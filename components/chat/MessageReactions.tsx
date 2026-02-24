"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const ALLOWED_EMOJIS = ["👍", "❤️", "😂", "😮", "😢"];

interface ReactionSummary {
  count: number;
  userIds: string[];
}

interface MessageReactionsProps {
  messageId: Id<"messages">;
  reactions: Record<string, ReactionSummary>;
  myUserId: Id<"users">;
}

export default function MessageReactions({
  messageId,
  reactions,
  myUserId,
}: MessageReactionsProps) {
  const toggleReaction = useMutation(api.reactions.toggleReaction);

  const hasReactions = Object.keys(reactions).length > 0;

  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center gap-1 mt-1">
        {/* Existing reactions */}
        {hasReactions &&
          Object.entries(reactions).map(([emoji, { count, userIds }]) => {
            const myReacted = userIds.includes(myUserId);
            return (
              <button
                key={emoji}
                onClick={() => toggleReaction({ messageId, emoji })}
                className={cn(
                  "flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-xs transition-colors hover:bg-muted",
                  myReacted
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background"
                )}
              >
                <span>{emoji}</span>
                <span>{count}</span>
              </button>
            );
          })}

        {/* Add reaction picker */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button className="opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-full border border-border bg-background hover:bg-muted w-6 h-6 text-xs transition-all">
              +
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" className="p-1">
            <div className="flex gap-1">
              {ALLOWED_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => toggleReaction({ messageId, emoji })}
                  className="text-base hover:scale-125 transition-transform p-0.5"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
