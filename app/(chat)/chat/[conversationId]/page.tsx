"use client";

import { use } from "react";
import { Id } from "@/convex/_generated/dataModel";
import ChatHeader from "@/components/chat/ChatHeader";
import MessageList from "@/components/chat/MessageList";
import MessageInput from "@/components/chat/MessageInput";
import TypingIndicator from "@/components/chat/TypingIndicator";

interface ConversationPageProps {
  params: Promise<{ conversationId: string }>;
}

export default function ConversationPage({ params }: ConversationPageProps) {
  const { conversationId } = use(params);
  const convId = conversationId as Id<"conversations">;

  return (
    <div className="flex flex-col h-full">
      <ChatHeader conversationId={convId} showBack={true} />
      <MessageList conversationId={convId} />
      <TypingIndicator conversationId={convId} />
      <MessageInput conversationId={convId} />
    </div>
  );
}
