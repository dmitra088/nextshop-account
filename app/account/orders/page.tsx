import type { Metadata } from "next";
import { requireUser } from "@dmitra088/nextshop-web-kit/auth/server";
import { getOrdersFor } from "@dmitra088/nextshop-web-kit/server/orders";
import Breadcrumbs from "@dmitra088/nextshop-web-kit/ui/breadcrumbs";
import OrderCard from "@dmitra088/nextshop-web-kit/ui/order-card";
import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import BuyAgainButton from "@/components/buy-again-button";
import { accountCrumb } from "@/lib/account";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage() {
  const { user } = await requireUser("/account/orders");
  // This shopper's placed orders plus the two seed orders, re-addressed to them as sample history.
  const orders = await getOrdersFor(user.email);

  return (
    <>
      <Breadcrumbs parents={[accountCrumb]} current="Orders" />
      <div className="flex flex-col gap-5">
        <h1 className="mb-[22px] text-[28px] font-semibold tracking-[-0.02em]">Orders</h1>
        {orders.length > 0 ? (
          <ul className="flex flex-col gap-5">
            {orders.map((order) => (
              <li key={order.id}>
                <OrderCard order={order} buyAgain={<BuyAgainButton orderId={order.id} />} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted text-[14px]">
            No orders yet.{" "}
            <ZoneLink href="/#departments" className="text-accent underline">
              Start with a department
            </ZoneLink>
            .
          </p>
        )}
      </div>
    </>
  );
}
