"use client";

import { useQuery } from "convex/react";
import { useRouter, useParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatConversationTime } from "@/lib/formatTimestamp";
import { cn } from "@/lib/utils";
import { Search, MessageSquarePlus, Users } from "lucide-react";
import NewConversationDialog from "./NewConversationDialog";
import { UserButton } from "@clerk/nextjs";

interface ConversationUser {
  _id: Id<"users">;
  name: string;
  imageUrl?: string;
  email: string;
}

interface ConversationItem {
  _id: string;
  isGroup?: boolean;
  groupName?: string;
  lastMessageAt?: number;
  participantIds: Id<"users">[];
  otherParticipants: (ConversationUser | null)[];
  lastMessage: { body: string; deleted?: boolean } | null;
  unreadCount: number;
}

interface SidebarProps {
  onConversationSelect?: () => void;
}

export default function Sidebar({ onConversationSelect }: SidebarProps) {
  const router = useRouter();
  const params = useParams();
  const currentConversationId = params?.conversationId as string | undefined;

  const rawConversations = useQuery(api.conversations.listMine);
  const conversations = rawConversations as ConversationItem[] | undefined;
  const rawOnlineIds = useQuery(api.presence.getOnlineUserIds);
  const onlineUserIds = rawOnlineIds as Id<"users">[] | undefined;
  const [search, setSearch] = useState("");
  const [showNewConv, setShowNewConv] = useState(false);

  const filteredConversations = conversations?.filter((conv: ConversationItem) => {
    if (!search.trim()) return true;
    if (conv.isGroup && conv.groupName) {
      return conv.groupName.toLowerCase().includes(search.toLowerCase());
    }
    return conv.otherParticipants.some((p: ConversationUser | null) =>
      p?.name.toLowerCase().includes(search.toLowerCase())
    );
  });

  const getConversationName = (conv: ConversationItem) => {
    if (conv.isGroup) return conv.groupName ?? "Group Chat";
    return conv.otherParticipants[0]?.name ?? "Unknown";
  };

  const getConversationImage = (conv: ConversationItem): string | undefined => {
    if (conv.isGroup) return undefined;
    return conv.otherParticipants[0]?.imageUrl;
  };

  const isConversationOnline = (conv: ConversationItem): boolean => {
    if (conv.isGroup) return false;
    const otherId = conv.otherParticipants[0]?._id;
    if (!otherId) return false;
    return onlineUserIds?.includes(otherId) ?? false;
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <div className="flex h-full flex-col bg-white border-r border-border">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <MessageSquarePlus className="h-4 w-4 text-primary-foreground" />
          </div>
          <h1 className="text-lg font-bold">Tars Chat</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowNewConv(true)}
            title="New conversation"
          >
            <MessageSquarePlus className="h-5 w-5" />
          </Button>
          <UserButton afterSignOutUrl="/sign-in" />
        </div>
      </div>

      {/* Search */}
      <div className="p-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
      </div>

      {/* Conversations List */}
      <ScrollArea className="flex-1">
        {conversations === undefined ? (
          // Loading skeletons
          <div className="p-3 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-2">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredConversations?.length === 0 ? (
          <div className="p-6 text-center">
            {search ? (
              <div className="space-y-2">
                <Search className="h-8 w-8 mx-auto text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  No conversations matching &quot;{search}&quot;
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <Users className="h-10 w-10 mx-auto text-muted-foreground" />
                <div>
                  <p className="font-medium text-sm">No conversations yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Start chatting by clicking the + button above
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-1">
            {filteredConversations?.map((conv) => {
              const name = getConversationName(conv);
              const image = getConversationImage(conv);
              const isOnline = isConversationOnline(conv);
              const isActive = conv._id === currentConversationId;
              const lastMsgPreview = conv.lastMessage
                ? conv.lastMessage.deleted
                  ? "This message was deleted"
                  : conv.lastMessage.body.length > 40
                    ? conv.lastMessage.body.slice(0, 40) + "..."
                    : conv.lastMessage.body
                : "No messages yet";

              return (
                <button
                  key={conv._id}
                  onClick={() => {
                    router.push(`/chat/${conv._id}`);
                    onConversationSelect?.();
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-muted/60",
                    isActive && "bg-primary/10 hover:bg-primary/15"
                  )}
                >
                  <div className="relative shrink-0">
                    <Avatar className="h-10 w-10">
                      {image && <AvatarImage src={image} alt={name} />}
                      <AvatarFallback
                        className={cn(
                          "text-sm",
                          conv.isGroup && "bg-violet-100 text-violet-700"
                        )}
                      >
                        {conv.isGroup ? (
                          <Users className="h-4 w-4" />
                        ) : (
                          getInitials(name)
                        )}
                      </AvatarFallback>
                    </Avatar>
                    {isOnline && (
                      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-white" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "text-sm font-medium truncate",
                          isActive && "text-primary"
                        )}
                      >
                        {name}
                      </span>
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        {conv.lastMessageAt && (
                          <span className="text-xs text-muted-foreground">
                            {formatConversationTime(conv.lastMessageAt)}
                          </span>
                        )}
                        {conv.unreadCount > 0 && (
                          <Badge className="h-5 min-w-5 px-1.5 text-xs">
                            {conv.unreadCount > 99 ? "99+" : conv.unreadCount}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <p
                      className={cn(
                        "text-xs truncate mt-0.5",
                        conv.unreadCount > 0
                          ? "text-foreground font-medium"
                          : "text-muted-foreground"
                      )}
                    >
                      {lastMsgPreview}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* New Conversation Dialog */}
      <NewConversationDialog
        open={showNewConv}
        onClose={() => setShowNewConv(false)}
      />
    </div>
  );
}
