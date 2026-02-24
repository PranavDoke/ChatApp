"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMessageTime } from "@/lib/formatTimestamp";
import { cn } from "@/lib/utils";
import { ChevronDown, Trash2 } from "lucide-react";
import MessageReactions from "./MessageReactions";

interface MessageListProps {
  conversationId: Id<"conversations">;
}

interface MessageWithAuthor {
  _id: string;
  _creationTime: number;
  conversationId: Id<"conversations">;
  authorId: Id<"users">;
  body: string;
  deleted?: boolean;
  author: { name: string; imageUrl?: string; _id: Id<"users"> } | null;
  reactions: Record<string, { count: number; userIds: string[] }>;
  isMyMessage: boolean;
  myUserId: Id<"users">;
}

export default function MessageList({ conversationId }: MessageListProps) {
  const rawMessages = useQuery(api.messages.list, { conversationId });
  const messages = rawMessages as MessageWithAuthor[] | undefined;
  const markRead = useMutation(api.readReceipts.markRead);
  const softDelete = useMutation(api.messages.softDelete);

  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const prevMessageCountRef = useRef(0);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);

  // Mark as read when opening conversation
  useEffect(() => {
    markRead({ conversationId });
  }, [conversationId, markRead]);

  // Auto-scroll logic
  useEffect(() => {
    if (messages === undefined) return;

    const newCount = messages.length;
    const prevCount = prevMessageCountRef.current;

    if (newCount > prevCount) {
      if (isAtBottom) {
        // Scroll to bottom smoothly
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        setHasNewMessages(false);
        // Mark as read
        markRead({ conversationId });
      } else {
        // User scrolled up — show indicator
        setHasNewMessages(true);
      }
    }

    prevMessageCountRef.current = newCount;
  }, [messages, isAtBottom, conversationId, markRead]);

  // Initial scroll to bottom
  useEffect(() => {
    if (messages !== undefined && prevMessageCountRef.current === 0) {
      bottomRef.current?.scrollIntoView();
      prevMessageCountRef.current = messages.length;
    }
  }, [messages]);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const atBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    setIsAtBottom(atBottom);
    if (atBottom) {
      setHasNewMessages(false);
      markRead({ conversationId });
    }
  }, [conversationId, markRead]);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    setIsAtBottom(true);
    setHasNewMessages(false);
    markRead({ conversationId });
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  if (messages === undefined) {
    return (
      <div className="flex-1 p-4 space-y-4 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "flex items-end gap-2",
              i % 3 === 2 && "flex-row-reverse"
            )}
          >
            <Skeleton className="h-8 w-8 rounded-full shrink-0" />
            <Skeleton
              className={cn(
                "h-10 rounded-2xl",
                i % 3 === 2 ? "w-48" : "w-64"
              )}
            />
          </div>
        ))}
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div className="rounded-full bg-muted p-6 mb-4">
          <svg
            className="h-10 w-10 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>
        <h3 className="font-semibold text-lg">No messages yet</h3>
        <p className="text-muted-foreground text-sm mt-1">
          Send a message to start the conversation!
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex-1 overflow-hidden">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto px-4 py-4 space-y-1"
      >
        {messages.map((msg, idx) => {
          const prevMsg = messages[idx - 1];
          const isSameAuthor = prevMsg?.authorId === msg.authorId;
          const timeDiff = prevMsg
            ? msg._creationTime - prevMsg._creationTime
            : Infinity;
          const showAvatar = !isSameAuthor || timeDiff > 5 * 60 * 1000;
          const showTimestamp =
            !prevMsg || msg._creationTime - prevMsg._creationTime > 10 * 60 * 1000;

          return (
            <div key={msg._id}>
              {showTimestamp && (
                <div className="flex items-center justify-center my-4">
                  <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
                    {formatMessageTime(msg._creationTime)}
                  </span>
                </div>
              )}
              <div
                className={cn(
                  "flex items-end gap-2 group",
                  msg.isMyMessage && "flex-row-reverse",
                  !showAvatar && (msg.isMyMessage ? "pr-10" : "pl-10")
                )}
                onMouseEnter={() => setHoveredMessageId(msg._id)}
                onMouseLeave={() => setHoveredMessageId(null)}
              >
                {/* Avatar */}
                {showAvatar && (
                  <Avatar className="h-8 w-8 shrink-0 mb-1">
                    {msg.author?.imageUrl && (
                      <AvatarImage
                        src={msg.author.imageUrl}
                        alt={msg.author.name}
                      />
                    )}
                    <AvatarFallback className="text-xs">
                      {getInitials(msg.author?.name ?? "?")}
                    </AvatarFallback>
                  </Avatar>
                )}

                {/* Bubble + actions */}
                <div
                  className={cn(
                    "flex flex-col max-w-[70%]",
                    msg.isMyMessage && "items-end"
                  )}
                >
                  {showAvatar && !msg.isMyMessage && (
                    <span className="text-xs text-muted-foreground mb-1 ml-1">
                      {msg.author?.name}
                    </span>
                  )}

                  <div className="relative flex items-center gap-1">
                    {/* Delete button (for own messages) */}
                    {msg.isMyMessage &&
                      !msg.deleted &&
                      hoveredMessageId === msg._id && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 opacity-70 hover:opacity-100 hover:text-destructive"
                          onClick={() =>
                            softDelete({ messageId: msg._id as Id<"messages"> })
                          }
                          title="Delete message"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}

                    <div
                      className={cn(
                        "rounded-2xl px-3 py-2 text-sm break-words",
                        msg.isMyMessage
                          ? "bg-primary text-primary-foreground rounded-br-sm"
                          : "bg-muted text-foreground rounded-bl-sm",
                        msg.deleted && "opacity-60"
                      )}
                    >
                      {msg.deleted ? (
                        <em className="text-xs">This message was deleted</em>
                      ) : (
                        msg.body
                      )}
                    </div>
                  </div>

                  {/* Reactions */}
                  {!msg.deleted && (
                    <MessageReactions
                      messageId={msg._id as Id<"messages">}
                      reactions={msg.reactions}
                      myUserId={msg.myUserId}
                    />
                  )}

                  {/* Timestamp on last message in group */}
                  <span className="text-xs text-muted-foreground mt-1 mx-1">
                    {formatMessageTime(msg._creationTime)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* New messages indicator */}
      {hasNewMessages && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
          <Button
            onClick={scrollToBottom}
            size="sm"
            className="shadow-lg gap-1 rounded-full"
          >
            <ChevronDown className="h-4 w-4" />
            New messages
          </Button>
        </div>
      )}
    </div>
  );
}
