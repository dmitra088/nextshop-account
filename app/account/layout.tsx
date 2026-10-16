import type { ReactNode } from "react";
import { getShellData } from "@dmitra088/nextshop-web-kit/server/shell";
import StorefrontShell from "@dmitra088/nextshop-web-kit/ui/storefront-shell";
import AccountNav from "@/components/account-nav";

// Zone 4 · Manage. The storefront chrome stays whole, as in the design: utility bar, header and department row, so
// leaving the account area is one click to any department. The account sub-nav takes the same 248px left column the
// department rail uses elsewhere: one left column, two occupants, decided by zone. On mobile it becomes a chip row.
//
// This layout is chrome, not a guard: every page calls requireUser() itself, with its own path for ?next=.
//
// Type sizes in this zone are arbitrary values (text-[14px], text-[16px]), not text-sm/text-base: those also set a
// line-height (20px/24px), while the design leaves it at normal unless it names one (then: leading-*).
export default async function AccountLayout({ children }: { children: ReactNode }) {
  // Cached per request: the same read the header's "Wishlist · n" uses.
  const { wishlistCount } = await getShellData();

  return (
    <StorefrontShell>
      <div className="mx-auto flex w-full max-w-[1440px] items-start">
        <aside className="border-line-1 hidden w-[248px] flex-none self-stretch border-r px-5 py-6 md:block">
          <AccountNav wishlistCount={wishlistCount} />
        </aside>
        <div className="min-w-0 flex-1 px-4 pt-6 pb-10 md:px-8">
          <div className="md:hidden">
            <AccountNav wishlistCount={wishlistCount} compact />
          </div>
          {children}
        </div>
      </div>
    </StorefrontShell>
  );
}
