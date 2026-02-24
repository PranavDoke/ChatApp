import { mutation } from "./_generated/server";
import { v } from "convex/values";

/** Mark a conversation as read for the current user. */
export const markRead = mutation({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, { conversationId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return;

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.tokenIdentifier)
      )
      .unique();
    if (!me) return;

    const allReceipts = await ctx.db
      .query("readReceipts")
      .withIndex("by_conversation_user", (q) =>
        q.eq("conversationId", conversationId)
      )
      .collect();
    const existing = allReceipts.find((r) => r.userId === me._id) ?? null;

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, { lastReadTime: now });
    } else {
      await ctx.db.insert("readReceipts", {
        conversationId,
        userId: me._id,
        lastReadTime: now,
      });
    }
  },
});
