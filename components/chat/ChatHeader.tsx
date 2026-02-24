"use client";

import { useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConversationParticipant {
  _id: Id<"users">;
  name: string;
  imageUrl?: string;
}

interface ConversationDetail {
  _id: Id<"conversations">;
  isGroup?: boolean;
  groupName?: string;
  otherParticipants: (ConversationParticipant | null)[];
  allParticipants: (ConversationParticipant | null)[];
}

interface ChatHeaderProps {
  conversationId: Id<"conversations">;
  showBack?: boolean;
}

export default function ChatHeader({
  conversationId,
  showBack = false,
}: ChatHeaderProps) {
  const router = useRouter();
  const rawConversation = useQuery(api.conversations.getById, { conversationId });
  const conversation = rawConversation as ConversationDetail | null | undefined;
  const rawOnlineIds = useQuery(api.presence.getOnlineUserIds);
  const onlineUserIds = rawOnlineIds as Id<"users">[] | undefined;

  if (conversation === undefined) {
    return (
      <div className="flex items-center gap-3 p-4 border-b border-border bg-white h-16">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="space-y-1">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
    );
  }

  if (!conversation) return null;

  const isGroup = conversation.isGroup;
  const name = isGroup
    ? conversation.groupName ?? "Group Chat"
    : conversation.otherParticipants[0]?.name ?? "Unknown";
  const image = isGroup ? undefined : conversation.otherParticipants[0]?.imageUrl;
  const otherId = !isGroup ? conversation.otherParticipants[0]?._id : undefined;
  const isOnline = otherId && onlineUserIds?.includes(otherId as Id<"users">);

  const getInitials = (n: string) =>
    n
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-white h-16 shrink-0">
      {showBack && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/chat")}
          className="shrink-0 -ml-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
      )}

      <div className="relative">
        <Avatar className="h-9 w-9">
          {image && <AvatarImage src={image} alt={name} />}
          <AvatarFallback
            className={cn(
              "text-sm",
              isGroup && "bg-violet-100 text-violet-700"
            )}
          >
            {isGroup ? <Users className="h-4 w-4" /> : getInitials(name)}
          </AvatarFallback>
        </Avatar>
        {isOnline && (
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-white" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">{name}</p>
        <p className="text-xs text-muted-foreground">
          {isGroup
            ? `${conversation.allParticipants.length} members`
            : isOnline
              ? "Online"
              : "Offline"}
        </p>
      </div>
    </div>
  );
}
