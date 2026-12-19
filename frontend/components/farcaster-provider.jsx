"use client";

import { useEffect } from "react";
import { sdk } from "@farcaster/miniapp-sdk";

/**
 * Dismisses the Farcaster Mini App splash screen on mount.
 * Safely no-ops during standard browser visits outside a Farcaster host.
 */
export function FarcasterProvider({ children }) {
  useEffect(() => {
    let cancelled = false;

    async function notifyReady() {
      try {
        if (!cancelled) {
          await sdk.actions.ready();
        }
      } catch {
        // Not running inside a Farcaster Mini App host; ignore.
      }
    }

    notifyReady();
    return () => {
      cancelled = true;
    };
  }, []);

  return children;
}
