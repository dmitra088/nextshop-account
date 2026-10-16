import type { Metadata } from "next";
import NotFoundContent from "@dmitra088/nextshop-web-kit/ui/not-found-content";

export const metadata: Metadata = { title: "Not found" };

// Unmatched URLs this zone still owns (under /account-static) render here, inside the root layout only, so the page
// brings its own logo and theme toggle. Unknown pages under /account keep the account chrome (app/account/not-found).
export default function NotFound() {
  return <NotFoundContent standalone />;
}
