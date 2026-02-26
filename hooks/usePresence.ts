"use client";

import { useEffect } from "react";
import { useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";

export function usePresence() {
  const { isAuthenticated } = useConvexAuth();
  const heartbeat = useMutation(api.presence.heartbeat);

  useEffect(() => {
    if (!isAuthenticated) return;

    heartbeat();
    const interval = setInterval(() => { heartbeat(); }, 5000);
    return () => clearInterval(interval);
  }, [isAuthenticated, heartbeat]);
}
