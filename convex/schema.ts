import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    imageUrl: v.optional(v.string()),
  }).index("by_clerk_id", ["clerkId"]),

  conversations: defineTable({
    // Sorted array of user IDs (for deduplication of DMs)
    participantIds: v.array(v.id("users")),
    // Optional group fields
    isGroup: v.optional(v.boolean()),
    groupName: v.optional(v.string()),
    lastMessageAt: v.optional(v.number()),
  }).index("by_last_message", ["lastMessageAt"]),

  messages: defineTable({
    conversationId: v.id("conversations"),
    authorId: v.id("users"),
    body: v.string(),
    deleted: v.optional(v.boolean()),
  })
    .index("by_conversation", ["conversationId"])
    .index("by_conversation_creation", ["conversationId"]),

  presence: defineTable({
    userId: v.id("users"),
    updatedAt: v.number(),
    // Typing state per conversation
    typing: v.optional(v.boolean()),
    typingConversationId: v.optional(v.id("conversations")),
  }).index("by_user", ["userId"]),

  readReceipts: defineTable({
    conversationId: v.id("conversations"),
    userId: v.id("users"),
    lastReadTime: v.number(),
  })
    .index("by_conversation_user", ["conversationId", "userId"])
    .index("by_user", ["userId"]),

  reactions: defineTable({
    messageId: v.id("messages"),
    userId: v.id("users"),
    emoji: v.string(),
  })
    .index("by_message", ["messageId"])
    .index("by_message_user", ["messageId", "userId"]),
});
