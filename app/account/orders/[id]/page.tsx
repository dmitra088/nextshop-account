import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSession, requireUser } from "@dmitra088/nextshop-web-kit/auth/server";
import { statusLabel, type OrderStatus } from "@dmitra088/nextshop-web-kit/commerce/orders";
import { getOrderFor } from "@dmitra088/nextshop-web-kit/server/orders";
import Breadcrumbs from "@dmitra088/nextshop-web-kit/ui/breadcrumbs";
import { statusTone } from "@dmitra088/nextshop-web-kit/ui/order-card";
import { OrderFacts, OrderItems } from "@dmitra088/nextshop-web-kit/ui/order-details";
import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import { accountCrumb } from "@/lib/account";

type OrderPageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: OrderPageProps): Promise<Metadata> {
  const { id } = await params;
  // The page itself fails closed if auth-service is down; the title just mustn't take the page down first.
  const session = await getSession().catch(() => null);
  const order = session ? await getOrderFor(id, session.user.email) : undefined;
  return { title: order ? `Order ${order.id}` : "Not found" };
}

const PROGRESS = ["Order placed", "Shipped", "Delivered"];
const reached: Record<OrderStatus, number> = { processing: 1, "in-transit": 2, delivered: 3 };

export default async function AccountOrderPage({ params }: OrderPageProps) {
  const { id } = await params;
  const { user } = await requireUser(`/account/orders/${encodeURIComponent(id)}`);
  // Only this shopper's orders (and their sample history) resolve; anyone else's order number is a 404.
  const order = await getOrderFor(id, user.email);
  if (!order) notFound();

  return (
    <>
      <Breadcrumbs
        parents={[accountCrumb, { label: "Orders", href: "/account/orders" }]}
        current={`Order ${order.id}`}
      />
      <div className="flex flex-col gap-[26px]">
        <div className="flex flex-wrap items-end gap-4">
          <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Order {order.id}</h1>
          <p className={`mb-1 text-[14px] font-semibold ${statusTone[order.status]}`}>{statusLabel(order)}</p>
          {/* Order → return is the only nested flow in the account zone. */}
          {order.status === "delivered" && (
            <ZoneLink
              href={`/account/returns/new?order=${order.id}`}
              className="btn btn-secondary btn-sm border-line-3 ml-auto font-medium"
            >
              Start a return
            </ZoneLink>
          )}
        </div>

        <section id="tracking" aria-labelledby="tracking-title" className="scroll-mt-6">
          <h2 id="tracking-title" className="sr-only">
            Delivery progress
          </h2>
          <ol className="grid grid-cols-3 gap-2 text-[12.5px]">
            {PROGRESS.map((step, i) => {
              const done = i < reached[order.status];
              return (
                <li key={step} className="flex flex-col gap-2">
                  <span aria-hidden="true" className={`h-1.5 rounded-full ${done ? "bg-ink" : "bg-line-2"}`} />
                  <span className={done ? "text-ink font-medium" : "text-subtle"}>
                    {step}
                    <span className="sr-only">{done ? " — done" : " — not yet"}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Side by side whenever both fit at 280px or more, as in the design; stacked on phones. */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] items-start gap-9">
          <OrderItems order={order} />
          <OrderFacts order={order} />
        </div>
      </div>
    </>
  );
}
