"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Search, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface NewConversationDialogProps {
  open: boolean;
  onClose: () => void;
}

type TabType = "dm" | "group";

export default function NewConversationDialog({
  open,
  onClose,
}: NewConversationDialogProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabType>("dm");
  const [search, setSearch] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<Id<"users">[]>([]);
  const [groupName, setGroupName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const allUsers = useQuery(api.users.listOthers) as Array<{
    _id: Id<"users">;
    name: string;
    email: string;
    imageUrl?: string;
  }> | undefined;
  const getOrCreate = useMutation(api.conversations.getOrCreate);
  const createGroup = useMutation(api.conversations.createGroup);

  const filtered = allUsers?.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const handleDMClick = async (userId: Id<"users">) => {
    setIsLoading(true);
    try {
      const convId = await getOrCreate({ otherUserId: userId });
      router.push(`/chat/${convId}`);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const toggleUser = (userId: Id<"users">) => {
    setSelectedUsers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) return;
    setIsLoading(true);
    try {
      const convId = await createGroup({
        memberIds: selectedUsers,
        groupName: groupName.trim(),
      });
      router.push(`/chat/${convId}`);
      onClose();
      setSelectedUsers([]);
      setGroupName("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
    setSearch("");
    setSelectedUsers([]);
    setGroupName("");
    setTab("dm");
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="sm:max-w-md p-0 gap-0">
        <DialogHeader className="p-4 border-b">
          <DialogTitle>New Conversation</DialogTitle>
          <div className="flex gap-1 mt-3">
            <Button
              variant={tab === "dm" ? "default" : "outline"}
              size="sm"
              onClick={() => setTab("dm")}
              className="flex-1"
            >
              Direct Message
            </Button>
            <Button
              variant={tab === "group" ? "default" : "outline"}
              size="sm"
              onClick={() => setTab("group")}
              className="flex-1"
            >
              <Users className="h-4 w-4 mr-1" />
              Group Chat
            </Button>
          </div>
        </DialogHeader>

        <div className="p-3 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
        </div>

        {tab === "group" && (
          <div className="p-3 border-b space-y-2">
            <Input
              placeholder="Group name..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="h-9"
            />
            {selectedUsers.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {selectedUsers.map((id) => {
                  const user = allUsers?.find((u) => u._id === id);
                  if (!user) return null;
                  return (
                    <Badge key={id} variant="secondary" className="gap-1 pr-1">
                      {user.name}
                      <button
                        onClick={() => toggleUser(id)}
                        className="hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <ScrollArea className="h-64">
          {allUsers === undefined ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              Loading users...
            </div>
          ) : filtered?.length === 0 ? (
            <div className="p-6 text-center">
              <Search className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No users found</p>
            </div>
          ) : (
            <div className="py-1">
              {filtered?.map((user) => {
                const isSelected = selectedUsers.includes(user._id);
                return (
                  <button
                    key={user._id}
                    onClick={() =>
                      tab === "dm"
                        ? handleDMClick(user._id)
                        : toggleUser(user._id)
                    }
                    disabled={isLoading}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60",
                      isSelected && tab === "group" && "bg-primary/10"
                    )}
                  >
                    <Avatar className="h-8 w-8">
                      {user.imageUrl && (
                        <AvatarImage src={user.imageUrl} alt={user.name} />
                      )}
                      <AvatarFallback className="text-xs">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {user.email}
                      </p>
                    </div>
                    {tab === "group" && isSelected && (
                      <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                        <span className="text-xs text-white">✓</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>

        {tab === "group" && (
          <div className="p-4 border-t">
            <Button
              onClick={handleCreateGroup}
              disabled={
                isLoading || !groupName.trim() || selectedUsers.length === 0
              }
              className="w-full"
            >
              Create Group ({selectedUsers.length} members)
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
