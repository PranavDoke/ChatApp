"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface TypingIndicatorProps {
  conversationId: Id<"conversations">;
}

export default function TypingIndicator({
  conversationId,
}: TypingIndicatorProps) {
  const typingUsers = useQuery(api.presence.getTypingUsers, { conversationId });

  if (!typingUsers || typingUsers.length === 0) {
    return <div className="h-6" />; // placeholder to prevent layout shift
  }

  const names =
    typingUsers.length === 1
      ? typingUsers[0]?.name
      : typingUsers.length === 2
        ? `${typingUsers[0]?.name} and ${typingUsers[1]?.name}`
        : `${typingUsers[0]?.name} and ${typingUsers.length - 1} others`;

  return (
    <div className="flex items-center gap-2 px-4 py-1 h-6">
      <div className="flex items-center gap-0.5">
        <span className="typing-dot bg-muted-foreground" />
        <span className="typing-dot bg-muted-foreground" />
        <span className="typing-dot bg-muted-foreground" />
      </div>
      <span className="text-xs text-muted-foreground">
        {names} {typingUsers.length === 1 ? "is" : "are"} typing...
      </span>
    </div>
  );
}
