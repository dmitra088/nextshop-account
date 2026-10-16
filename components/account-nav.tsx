import ZoneNavLink from "@dmitra088/nextshop-web-kit/ui/zone-nav-link";
import SignOutButton from "./sign-out-button";

/**
 * The persistent account sub-nav. One entry per /account route, kept in route-tree order: adding a page under
 * app/account means adding one entry here. Prefix matching keeps "Orders" active on an order's detail page and
 * "Returns" on the start-return form.
 */
export default function AccountNav({ wishlistCount, compact = false }: { wishlistCount: number; compact?: boolean }) {
  const items = [
    { href: "/account", label: "Overview", exact: true },
    { href: "/account/orders", label: "Orders" },
    { href: "/account/returns", label: "Returns" },
    { href: "/account/wishlist", label: `Wishlist · ${wishlistCount}` },
    { href: "/account/addresses", label: "Addresses" },
    { href: "/account/profile", label: "Profile & security" },
  ];

  // Below md the side column becomes a full-bleed row of chips above the page, ruled off from it.
  if (compact) {
    return (
      <nav aria-label="My account" className="border-line-1 -mx-4 -mt-1 mb-[18px] overflow-x-auto border-b px-4 pb-3">
        <ul className="flex gap-2">
          {items.map((item) => (
            <li key={item.href} className="flex-none">
              <ZoneNavLink
                href={item.href}
                exact={item.exact}
                className="flex min-h-10 items-center rounded-full border px-[15px] text-[13px] whitespace-nowrap"
                activeClassName="border-ink bg-ink text-on-ink font-semibold"
                inactiveClassName="border-line-3 text-muted"
              >
                {item.label}
              </ZoneNavLink>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="My account">
      <p className="label-mono mb-2.5">My account</p>
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.href}>
            <ZoneNavLink
              href={item.href}
              exact={item.exact}
              className="flex min-h-11 items-center rounded px-3 py-[11px] text-[14px]"
              activeClassName="bg-wash font-semibold text-ink"
              inactiveClassName="text-muted hover:bg-canvas hover:text-ink"
            >
              {item.label}
            </ZoneNavLink>
          </li>
        ))}
      </ul>
      <div className="border-line-1 mt-3.5 border-t pt-2">
        <SignOutButton className="text-muted hover:bg-canvas hover:text-ink min-h-11 w-full cursor-pointer px-3 py-[11px] text-left text-[14px] disabled:cursor-default" />
      </div>
    </nav>
  );
}
