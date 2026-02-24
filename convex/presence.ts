import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const ONLINE_THRESHOLD_MS = 15_000; // 15 seconds

/** Heartbeat — call every 5s to signal "online". */
export const heartbeat = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return;

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.tokenIdentifier)
      )
      .unique();
    if (!me) return;

    const existing = await ctx.db
      .query("presence")
      .withIndex("by_user", (q) => q.eq("userId", me._id))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { updatedAt: Date.now() });
    } else {
      await ctx.db.insert("presence", {
        userId: me._id,
        updatedAt: Date.now(),
        typing: false,
      });
    }
  },
});

/** Update typing state for the current user in a conversation. */
export const setTyping = mutation({
  args: {
    typing: v.boolean(),
    conversationId: v.optional(v.id("conversations")),
  },
  handler: async (ctx, { typing, conversationId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return;

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.tokenIdentifier)
      )
      .unique();
    if (!me) return;

    const existing = await ctx.db
      .query("presence")
      .withIndex("by_user", (q) => q.eq("userId", me._id))
      .unique();

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        typing,
        typingConversationId: conversationId,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("presence", {
        userId: me._id,
        updatedAt: now,
        typing,
        typingConversationId: conversationId,
      });
    }
  },
});

/** Get all online user IDs. */
export const getOnlineUserIds = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const allPresence = await ctx.db.query("presence").collect();
    return allPresence
      .filter((p) => now - p.updatedAt < ONLINE_THRESHOLD_MS)
      .map((p) => p.userId);
  },
});

/** Get users who are typing in a specific conversation. */
export const getTypingUsers = query({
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

    const now = Date.now();
    const allPresence = await ctx.db.query("presence").collect();

    const typingPresence = allPresence.filter(
      (p) =>
        p.typing === true &&
        p.typingConversationId === conversationId &&
        p.userId !== me._id &&
        now - p.updatedAt < ONLINE_THRESHOLD_MS
    );

    const users = await Promise.all(
      typingPresence.map((p) => ctx.db.get(p.userId))
    );

    return users.filter((u) => u !== null);
  },
});
