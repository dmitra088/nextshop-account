import type { Metadata } from "next";
import { firstName, requireUser } from "@dmitra088/nextshop-web-kit/auth/server";
import { getOrdersFor } from "@dmitra088/nextshop-web-kit/server/orders";
import { getWishlistIds } from "@dmitra088/nextshop-web-kit/server/wishlist";
import Breadcrumbs from "@dmitra088/nextshop-web-kit/ui/breadcrumbs";
import OrderCard from "@dmitra088/nextshop-web-kit/ui/order-card";
import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import { accountCrumb, returnableCount } from "@/lib/account";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const { user } = await requireUser("/account");
  const [orders, wishlist] = await Promise.all([getOrdersFor(user.email), getWishlistIds()]);
  const tiles = [
    { href: "/account/orders", label: "Orders", value: String(orders.length) },
    { href: "/account/wishlist", label: "Saved items", value: String(wishlist.length) },
    { href: "/account/returns", label: "Eligible to return", value: String(returnableCount(orders)) },
  ];

  return (
    <>
      <Breadcrumbs current={accountCrumb.label} />
      <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Hello, {firstName(user)}</h1>
      <p className="text-muted mt-1 mb-6 text-[14px]">{user.email}</p>

      <ul className="mb-10 grid gap-4 md:grid-cols-3">
        {tiles.map((tile) => (
          <li key={tile.href}>
            <ZoneLink href={tile.href} className="card hover:border-ink flex flex-col gap-1.5 p-5">
              <span className="label-mono">{tile.label}</span>
              <span className="text-[26px] font-semibold tracking-[-0.02em]">{tile.value}</span>
            </ZoneLink>
          </li>
        ))}
      </ul>

      {orders[0] && (
        <section aria-labelledby="recent-order-title">
          <div className="mb-3 flex items-baseline">
            <h2 id="recent-order-title" className="text-[16px] font-semibold">
              Most recent order
            </h2>
            <ZoneLink href="/account/orders" className="text-accent ml-auto text-[14px] hover:underline">
              All orders
            </ZoneLink>
          </div>
          {/* The overview offers only "View order"; buying again and returns live on the orders page. */}
          <OrderCard order={orders[0]} compact />
        </section>
      )}
    </>
  );
}
