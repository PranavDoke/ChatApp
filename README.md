# Tars Chat — Real-Time Messaging App

A real-time chat application built with **Next.js 15**, **TypeScript**, **Convex**, and **Clerk**.

## Features

1. ✅ Authentication (Clerk — email + social login)
2. ✅ User List & Search
3. ✅ One-on-One Direct Messages (real-time via Convex subscriptions)
4. ✅ Message Timestamps (smart formatting)
5. ✅ Empty States
6. ✅ Responsive Layout (mobile + desktop)
7. ✅ Online/Offline Status (heartbeat presence)
8. ✅ Typing Indicator ("Alex is typing...")
9. ✅ Unread Message Count (badge per conversation)
10. ✅ Smart Auto-Scroll (↓ New messages button)
11. ✅ Delete Own Messages (soft delete)
12. ✅ Message Reactions (👍 ❤️ 😂 😮 😢)
13. ✅ Loading & Error States (skeletons + retry)
14. ✅ Group Chat (create groups with multiple members)

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Backend/Database/Realtime:** Convex
- **Authentication:** Clerk
- **UI Components:** Radix UI primitives (shadcn-style)

---

## Setup Instructions

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd tars-chat
npm install
```

### 2. Set Up Convex

1. Go to [convex.dev](https://convex.dev) and create a free account
2. Create a new project
3. Run the Convex CLI to link your project:
   ```bash
   npx convex dev
   ```
   This will:
   - Ask you to log in or create a Convex account
   - Create a new Convex project (or link to existing)
   - Generate `convex/_generated/` directory
   - Give you your `NEXT_PUBLIC_CONVEX_URL`

### 3. Set Up Clerk

1. Go to [clerk.dev](https://clerk.com) and create a free account
2. Create a new application (enable Email + Google login)
3. Get your **Publishable Key** and **Secret Key** from the Clerk dashboard
4. **Create JWT Template for Convex:**
   - In Clerk Dashboard → JWT Templates → New Template
   - Select **Convex** template
   - The template name MUST be `convex` (it's pre-filled)
   - Copy the **Issuer URL** (this is your `CLERK_JWT_ISSUER_DOMAIN`)
   - Click Save
5. **Configure Clerk URLs in Dashboard:**
   - Sign-in URL: `/sign-in`
   - Sign-up URL: `/sign-up`
   - After sign-in URL: `/`
   - After sign-up URL: `/`

### 4. Configure Environment Variables

Copy `.env.local` and fill in your values:

```env
# Convex (from step 2)
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud

# Clerk (from step 3)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxx
CLERK_SECRET_KEY=sk_test_xxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# Clerk JWT Issuer Domain (the Issuer URL from the JWT template, e.g. https://your-app.clerk.accounts.dev)
CLERK_JWT_ISSUER_DOMAIN=https://your-app.clerk.accounts.dev
```

### 5. Configure Convex with Clerk

Make sure `convex/auth.config.ts` has your Clerk issuer:
```ts
export default {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN!,
      applicationID: "convex",
    },
  ],
};
```

Then push the auth config to Convex:
```bash
npx convex dev
```

### 6. Run Development Server

In one terminal, run Convex (watches for schema/function changes):
```bash
npx convex dev
```

In another terminal, run Next.js:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Vercel

1. Push to GitHub
2. Import repo at [vercel.com](https://vercel.com)
3. Add all environment variables from `.env.local` in Vercel project settings
4. Deploy Convex to production:
   ```bash
   npx convex deploy
   ```
5. Vercel will auto-build and deploy on every push

---

## Project Structure

```
tars-chat/
├── app/
│   ├── (auth)/
│   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   └── sign-up/[[...sign-up]]/page.tsx
│   ├── (chat)/
│   │   ├── layout.tsx          # Chat shell with sidebar
│   │   ├── chat/
│   │   │   ├── page.tsx        # Empty state
│   │   │   └── [conversationId]/page.tsx
│   ├── layout.tsx              # Root layout (Clerk + Convex providers)
│   ├── page.tsx                # Redirect based on auth state
│   └── globals.css
├── components/
│   ├── chat/
│   │   ├── Sidebar.tsx         # Conversation list
│   │   ├── ChatHeader.tsx      # Conversation header + online status
│   │   ├── MessageList.tsx     # Messages + auto-scroll
│   │   ├── MessageInput.tsx    # Send messages + typing indicator trigger
│   │   ├── MessageReactions.tsx # Emoji reactions
│   │   ├── TypingIndicator.tsx # "X is typing..."
│   │   └── NewConversationDialog.tsx # DM + group creation
│   ├── providers/
│   │   └── ConvexClientProvider.tsx
│   ├── StoreUser.tsx
│   └── ui/                     # shadcn-style UI components
├── convex/
│   ├── schema.ts               # Database schema
│   ├── auth.config.ts          # Clerk JWT config
│   ├── users.ts                # User queries/mutations
│   ├── conversations.ts        # Conversation queries/mutations
│   ├── messages.ts             # Message queries/mutations
│   ├── presence.ts             # Online/typing presence
│   ├── readReceipts.ts         # Unread count tracking
│   └── reactions.ts            # Message reactions
├── hooks/
│   └── usePresence.ts          # Heartbeat hook
├── lib/
│   ├── formatTimestamp.ts      # Smart time formatting
│   └── utils.ts                # cn() helper
└── middleware.ts               # Clerk route protection
```

---

## Architecture Decisions

- **Convex real-time subscriptions** — `useQuery()` hooks automatically re-render when data changes via WebSocket. No manual pub/sub needed.
- **Presence heartbeat** — every 5s mutation to update `updatedAt`. "Online" = last heartbeat within 15s.
- **Typing indicator** — debounced `setTyping` mutation: sets `typing=true` on input change, resets to `false` after 2s of inactivity or on send.
- **Soft delete** — messages with `deleted=true` show "This message was deleted" in italics; the DB record is preserved.
- **Unread counts** — `readReceipts` table tracks `lastReadTime` per user per conversation; unread = messages newer than this time by other users.
- **Smart auto-scroll** — only auto-scrolls if the user is already at the bottom; otherwise shows "↓ New messages" button.
- **Group chats** — `conversations.participantIds` is an array supporting N members; DMs use sorted pair for deduplication.
```
