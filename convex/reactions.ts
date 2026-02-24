import { mutation } from "./_generated/server";
import { v } from "convex/values";

const ALLOWED_EMOJIS = ["👍", "❤️", "😂", "😮", "😢"];

/** Toggle a reaction on a message. */
export const toggleReaction = mutation({
  args: {
    messageId: v.id("messages"),
    emoji: v.string(),
  },
  handler: async (ctx, { messageId, emoji }) => {
    if (!ALLOWED_EMOJIS.includes(emoji)) throw new Error("Invalid emoji");

    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.tokenIdentifier)
      )
      .unique();
    if (!me) throw new Error("User not found");

    const allMsgReactions = await ctx.db
      .query("reactions")
      .withIndex("by_message_user", (q) =>
        q.eq("messageId", messageId)
      )
      .collect();
    const existing = allMsgReactions.find(
      (r) => r.userId === me._id && r.emoji === emoji
    ) ?? null;

    if (existing) {
      // Remove reaction (toggle off)
      await ctx.db.delete(existing._id);
    } else {
      // Add reaction
      await ctx.db.insert("reactions", {
        messageId,
        userId: me._id,
        emoji,
      });
    }
  },
});
