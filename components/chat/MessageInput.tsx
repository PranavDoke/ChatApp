"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MessageInputProps {
  conversationId: Id<"conversations">;
}

export default function MessageInput({ conversationId }: MessageInputProps) {
  const [body, setBody] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const sendMessage = useMutation(api.messages.send);
  const setTyping = useMutation(api.presence.setTyping);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const stopTyping = useCallback(() => {
    setTyping({ typing: false });
  }, [setTyping]);

  // Clean up typing on unmount
  useEffect(() => {
    return () => {
      clearTimeout(typingTimeoutRef.current);
      stopTyping();
    };
  }, [stopTyping]);

  const handleChange = (value: string) => {
    setBody(value);
    setSendError(null);

    if (value.length > 0) {
      // Set typing = true
      setTyping({ typing: true, conversationId });
      // Debounce: stop typing after 2s of inactivity
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping();
      }, 2000);
    } else {
      clearTimeout(typingTimeoutRef.current);
      stopTyping();
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!body.trim() || isSending) return;

    const messageBody = body.trim();
    setBody("");
    setIsSending(true);
    setSendError(null);

    // Stop typing
    clearTimeout(typingTimeoutRef.current);
    stopTyping();

    try {
      await sendMessage({ conversationId, body: messageBody });
    } catch (err) {
      setSendError("Failed to send message. Tap to retry.");
      setBody(messageBody); // restore
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-border bg-background p-3">
      {sendError && (
        <div
          className="mb-2 text-xs text-destructive bg-destructive/10 rounded-md px-3 py-2 cursor-pointer hover:bg-destructive/20 transition-colors"
          onClick={() => {
            setSendError(null);
            handleSubmit();
          }}
        >
          ⚠️ {sendError}
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2"
      >
        <Input
          value={body}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={isSending}
          className="flex-1 rounded-full bg-muted border-0 focus-visible:ring-1 focus-visible:ring-primary"
          autoComplete="off"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!body.trim() || isSending}
          className="rounded-full shrink-0"
        >
          {isSending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </form>
    </div>
  );
}
