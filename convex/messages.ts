import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/** Send a message in a conversation. */
export const send = mutation({
  args: {
    conversationId: v.id("conversations"),
    body: v.string(),
  },
  handler: async (ctx, { conversationId, body }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.tokenIdentifier)
      )
      .unique();
    if (!me) throw new Error("User not found");

    const conv = await ctx.db.get(conversationId);
    if (!conv) throw new Error("Conversation not found");
    if (!conv.participantIds.includes(me._id))
      throw new Error("Not a participant");

    const messageId = await ctx.db.insert("messages", {
      conversationId,
      authorId: me._id,
      body: body.trim(),
      deleted: false,
    });

    // Update conversation's lastMessageAt
    await ctx.db.patch(conversationId, { lastMessageAt: Date.now() });

    // Auto-mark as read for sender
    const allReceiptsForSend = await ctx.db
      .query("readReceipts")
      .withIndex("by_conversation_user", (q) =>
        q.eq("conversationId", conversationId)
      )
      .collect();
    const existing = allReceiptsForSend.find((r) => r.userId === me._id) ?? null;

    if (existing) {
      await ctx.db.patch(existing._id, { lastReadTime: Date.now() });
    } else {
      await ctx.db.insert("readReceipts", {
        conversationId,
        userId: me._id,
        lastReadTime: Date.now(),
      });
    }

    return messageId;
  },
});

/** List all messages in a conversation (oldest first). */
export const list = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, { conversationId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.tokenIdentifier)
      )
      .unique();
    if (!me) return [];

    const conv = await ctx.db.get(conversationId);
    if (!conv || !conv.participantIds.includes(me._id)) return [];

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", conversationId)
      )
      .order("asc")
      .collect();

    // Enrich with author info
    const authorIds = [...new Set(messages.map((m) => m.authorId))];
    const authors = await Promise.all(authorIds.map((id) => ctx.db.get(id)));
    const authorMap = new Map(authors.map((a) => [a?._id, a]));

    // Enrich with reactions
    return await Promise.all(
      messages.map(async (msg) => {
        const reactions = await ctx.db
          .query("reactions")
          .withIndex("by_message", (q) => q.eq("messageId", msg._id))
          .collect();

        const reactionSummary: Record<string, { count: number; userIds: string[] }> = {};
        for (const r of reactions) {
          if (!reactionSummary[r.emoji]) {
            reactionSummary[r.emoji] = { count: 0, userIds: [] };
          }
          reactionSummary[r.emoji].count++;
          reactionSummary[r.emoji].userIds.push(r.userId);
        }

        return {
          ...msg,
          author: authorMap.get(msg.authorId) ?? null,
          reactions: reactionSummary,
          isMyMessage: msg.authorId === me._id,
          myUserId: me._id,
        };
      })
    );
  },
});

/** Soft-delete a message (sets deleted = true, clears body). */
export const softDelete = mutation({
  args: { messageId: v.id("messages") },
  handler: async (ctx, { messageId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.tokenIdentifier)
      )
      .unique();
    if (!me) throw new Error("User not found");

    const message = await ctx.db.get(messageId);
    if (!message) throw new Error("Message not found");
    if (message.authorId !== me._id)
      throw new Error("Can only delete your own messages");

    await ctx.db.patch(messageId, { deleted: true, body: "" });
  },
});
