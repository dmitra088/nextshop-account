"use client";

import { useState, type ReactNode } from "react";
import { authClient } from "@dmitra088/nextshop-web-kit/auth/client";
import { clearCheckoutProgress } from "@/lib/actions";

/**
 * Sign-out (docs/contracts.md §6): clear this device's checkout progress with a Server Action, end the Better Auth
 * session from the browser (which sends the Origin Better Auth checks), then a full page load to the home page, which
 * belongs to another zone and has to re-render signed out anyway.
 */
export default function SignOutButton({
  className,
  children = "Sign out",
}: {
  className?: string;
  children?: ReactNode;
}) {
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    try {
      await clearCheckoutProgress();
    } catch {
      // The session had already ended (the action redirects to sign-in) or the request failed. Sign out regardless:
      // a session left behind is worse than stale checkout progress.
    }
    await authClient.signOut().catch(() => undefined);
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- "/" is the storefront zone's page: crossing zones has to be a full page load (docs/contracts.md §2, §6), which router.push would not do.
    window.location.assign("/");
  }

  return (
    <button type="button" onClick={signOut} disabled={pending} aria-busy={pending} className={className}>
      {pending ? "Signing out…" : children}
    </button>
  );
}
