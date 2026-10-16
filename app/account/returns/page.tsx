import type { Metadata } from "next";
import { requireUser } from "@dmitra088/nextshop-web-kit/auth/server";
import { formatShortDate } from "@dmitra088/nextshop-web-kit/commerce/format";
import { getOrdersFor } from "@dmitra088/nextshop-web-kit/server/orders";
import Breadcrumbs from "@dmitra088/nextshop-web-kit/ui/breadcrumbs";
import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import { accountCrumb, returnableItems } from "@/lib/account";

export const metadata: Metadata = { title: "Returns" };

type ReturnsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ReturnsPage({ searchParams }: ReturnsPageProps) {
  const { user } = await requireUser("/account/returns");
  const [{ started }, orders] = await Promise.all([searchParams, getOrdersFor(user.email)]);
  // Only confirm for one of this shopper's real orders rather than echoing whatever is in the URL.
  const startedOrder = orders.find((order) => order.id === started);
  const eligible = returnableItems(orders);

  return (
    <>
      <Breadcrumbs parents={[accountCrumb]} current="Returns" />
      <div className="flex flex-col gap-[22px]">
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Returns</h1>
          {eligible.length > 0 && (
            <ZoneLink href="/account/returns/new" className="btn btn-primary btn-sm ml-auto">
              Start a return
            </ZoneLink>
          )}
        </div>

        {startedOrder && (
          <p role="status" className="bg-accent-soft text-accent-strong rounded-md p-4 text-[13.5px] leading-[1.65]">
            Return requested for order {startedOrder.id}. We&apos;ve emailed you a prepaid label — drop the parcel at
            any courier point within 14 days.
          </p>
        )}

        <section aria-labelledby="eligible-title">
          <h2 id="eligible-title" className="mb-3 text-[16px] font-semibold">
            Eligible for return
          </h2>
          {eligible.length > 0 ? (
            <ul className="divide-line-1 border-line-1 divide-y border-y">
              {eligible.map(({ order, item, value }, index) => (
                <li key={`${index}-${value}`} className="flex flex-wrap items-center gap-4 py-4">
                  <span aria-hidden="true" className="stripes size-14 flex-none rounded" />
                  <div className="min-w-[160px] flex-1 text-[14px] leading-normal">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-muted text-[13px]">
                      Order {order.id} · delivered {formatShortDate(order.deliveryDate)}
                    </p>
                  </div>
                  <ZoneLink
                    href={`/account/returns/new?order=${order.id}&item=${encodeURIComponent(item.productId)}`}
                    className="btn btn-secondary btn-sm border-line-3 font-medium"
                  >
                    Return this item<span className="sr-only">: {item.name}</span>
                  </ZoneLink>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted text-[14px] leading-[1.6]">
              Nothing to return right now. Delivered items can be returned for 30 days.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
