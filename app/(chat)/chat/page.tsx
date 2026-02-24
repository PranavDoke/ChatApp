export const dynamic = "force-dynamic";

export default function ChatPage() {
  return (
    <div className="flex h-full items-center justify-center bg-muted/20">
      <div className="text-center space-y-4 p-8">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 mx-auto">
          <svg
            className="h-10 w-10 text-primary"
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
        <div>
          <h2 className="text-xl font-semibold">Welcome to Tars Chat</h2>
          <p className="text-muted-foreground text-sm mt-2 max-w-xs">
            Select a conversation from the sidebar or start a new one using the
            + button.
          </p>
        </div>
      </div>
    </div>
  );
}
