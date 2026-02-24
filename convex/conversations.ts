import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

/** Get-or-create a DM conversation between the current user and another user. */
export const getOrCreate = mutation({
  args: { otherUserId: v.id("users") },
  handler: async (ctx, { otherUserId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.tokenIdentifier)
      )
      .unique();
    if (!me) throw new Error("User not found");

    // Sort IDs to ensure canonical ordering for deduplication
    const ids: Id<"users">[] = [me._id, otherUserId].sort() as Id<"users">[];

    // Look for existing conversation with exactly these two participants
    const allConversations = await ctx.db
      .query("conversations")
      .collect();

    const existing = allConversations.find(
      (c) =>
        !c.isGroup &&
        c.participantIds.length === 2 &&
        c.participantIds.includes(ids[0]) &&
        c.participantIds.includes(ids[1])
    );

    if (existing) return existing._id;

    return await ctx.db.insert("conversations", {
      participantIds: ids,
      isGroup: false,
      lastMessageAt: Date.now(),
    });
  },
});

/** Create a new group conversation. */
export const createGroup = mutation({
  args: {
    memberIds: v.array(v.id("users")),
    groupName: v.string(),
  },
  handler: async (ctx, { memberIds, groupName }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.tokenIdentifier)
      )
      .unique();
    if (!me) throw new Error("User not found");

    const allIds = Array.from(new Set([me._id, ...memberIds])) as Id<"users">[];

    return await ctx.db.insert("conversations", {
      participantIds: allIds,
      isGroup: true,
      groupName,
      lastMessageAt: Date.now(),
    });
  },
});

/** List all conversations for the current user, enriched with participant info. */
export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.tokenIdentifier)
      )
      .unique();
    if (!me) return [];

    const allConversations = await ctx.db
      .query("conversations")
      .order("desc")
      .collect();

    const myConversations = allConversations.filter((c) =>
      c.participantIds.includes(me._id)
    );

    const enriched = await Promise.all(
      myConversations.map(async (conv) => {
        // Get other participants
        const participants = await Promise.all(
          conv.participantIds.map((id: Id<"users">) => ctx.db.get(id))
        );
        const otherParticipants = participants.filter(
          (p) => p !== null && p._id !== me._id
        );

        // Get last message
        const lastMessage = await ctx.db
          .query("messages")
          .withIndex("by_conversation", (q) =>
            q.eq("conversationId", conv._id)
          )
          .order("desc")
          .first();

        // Get unread count
        const allReadReceipts = await ctx.db
          .query("readReceipts")
          .withIndex("by_conversation_user", (q) =>
            q.eq("conversationId", conv._id)
          )
          .collect();
        const readReceipt = allReadReceipts.find((r) => r.userId === me._id) ?? null;

        const lastReadTime = readReceipt?.lastReadTime ?? 0;
        const allMessages = await ctx.db
          .query("messages")
          .withIndex("by_conversation", (q) =>
            q.eq("conversationId", conv._id)
          )
          .collect();

        const unreadCount = allMessages.filter(
          (m) => m._creationTime > lastReadTime && m.authorId !== me._id
        ).length;

        return {
          ...conv,
          otherParticipants,
          allParticipants: participants,
          lastMessage: lastMessage ?? null,
          unreadCount,
        };
      })
    );

    // Sort by lastMessageAt descending
    return enriched.sort(
      (a, b) => (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0)
    );
  },
});

/** Get a single conversation by ID. */
export const getById = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, { conversationId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.tokenIdentifier)
      )
      .unique();
    if (!me) return null;

    const conv = await ctx.db.get(conversationId);
    if (!conv) return null;
    if (!conv.participantIds.includes(me._id)) return null;

    const participants = await Promise.all(
      conv.participantIds.map((id: Id<"users">) => ctx.db.get(id))
    );

    const otherParticipants = participants.filter(
      (p) => p !== null && p._id !== me._id
    );

    return { ...conv, otherParticipants, allParticipants: participants };
  },
});
