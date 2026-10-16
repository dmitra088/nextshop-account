import { createZoneProxy } from "@dmitra088/nextshop-web-kit/proxy";

// In order: /account-static/healthz passes; paths another app owns get a plain 404 ("Not served by the account
// zone."); /account/** without a Better Auth session cookie gets a 307 to /login?next=…. It only checks that a cookie
// exists, so every page and Server Action still calls requireUser().
export const proxy = createZoneProxy("account");

export const config = {
  // Next only reads a matcher written out literally in this file. Everything except Next's own assets (served under
  // /_next or this zone's /account-static/_next), the dev overlay's /__nextjs_* endpoints and the favicon.
  matcher: ["/((?!_next/|__nextjs|favicon\.ico|account-static/_next/).*)"],
};
