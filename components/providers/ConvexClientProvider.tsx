"use client";

import { ConvexReactClient, ConvexProvider } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useAuth } from "@clerk/nextjs";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL ?? "";
const isValidConvexUrl =
  convexUrl.startsWith("https://") || convexUrl.startsWith("http://");

const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
const hasValidClerkKey =
  publishableKey.startsWith("pk_test_") ||
  publishableKey.startsWith("pk_live_");

// Always instantiate a client so Convex hooks never throw "missing provider".
// When URL is a placeholder, the client simply won't connect (hooks return
// undefined / loading state gracefully).
const convex = new ConvexReactClient(
  isValidConvexUrl ? convexUrl : "https://placeholder.convex.cloud"
);

export default function ConvexClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // With real Clerk keys: use authenticated Convex provider
  if (hasValidClerkKey) {
    return (
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        {children}
      </ConvexProviderWithClerk>
    );
  }
  // Without Clerk keys: use plain provider so hooks don't crash (unauthenticated)
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
