"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AlertTriangle, ExternalLink, Loader2 } from "lucide-react";

const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
const hasValidClerkKey =
  publishableKey.startsWith("pk_test_") ||
  publishableKey.startsWith("pk_live_");

// When keys are valid: just push to /chat — middleware handles the auth gate
function AuthRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/chat");
  }, [router]);
  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground text-sm">Loading Tars Chat...</p>
      </div>
    </div>
  );
}

// Shown when .env.local has not been filled in yet
function SetupRequired() {
  return (
    <div className="flex h-screen items-center justify-center bg-background p-6">
      <div className="max-w-md w-full rounded-xl border border-border bg-card p-8 space-y-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Setup Required</h1>
            <p className="text-sm text-muted-foreground">
              Configure your environment variables
            </p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          This app requires <strong>Clerk</strong> (auth) and{" "}
          <strong>Convex</strong> (database) credentials in{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs font-mono">
            .env.local
          </code>
          .
        </p>

        <ol className="space-y-4 text-sm">
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              1
            </span>
            <div>
              <p className="font-medium">Create a Convex project</p>
              <p className="text-muted-foreground">
                Run{" "}
                <code className="rounded bg-muted px-1 font-mono text-xs">
                  npx convex dev
                </code>{" "}
                and copy the deployment URL to{" "}
                <code className="font-mono text-xs">NEXT_PUBLIC_CONVEX_URL</code>
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              2
            </span>
            <div>
              <p className="font-medium">Create a Clerk application</p>
              <p className="text-muted-foreground">
                Sign up at clerk.com, create an app, copy your{" "}
                <code className="font-mono text-xs">
                  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
                </code>{" "}
                and{" "}
                <code className="font-mono text-xs">CLERK_SECRET_KEY</code>
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              3
            </span>
            <div>
              <p className="font-medium">Create a JWT template in Clerk</p>
              <p className="text-muted-foreground">
                In Clerk dashboard → JWT Templates → New → Convex. Copy the
                issuer URL to{" "}
                <code className="font-mono text-xs">CLERK_JWT_ISSUER_DOMAIN</code>
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              4
            </span>
            <div>
              <p className="font-medium">Restart the dev server</p>
              <p className="text-muted-foreground">
                Stop and re-run{" "}
                <code className="rounded bg-muted px-1 font-mono text-xs">
                  npm run dev
                </code>{" "}
                after updating{" "}
                <code className="font-mono text-xs">.env.local</code>
              </p>
            </div>
          </li>
        </ol>

        <a
          href="https://docs.convex.dev/auth/clerk"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <ExternalLink className="h-4 w-4" />
          View Convex + Clerk setup guide
        </a>
      </div>
    </div>
  );
}

export default function Home() {
  if (!hasValidClerkKey) {
    return <SetupRequired />;
  }
  return <AuthRedirect />;
}
