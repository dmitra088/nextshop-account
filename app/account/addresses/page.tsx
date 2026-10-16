import type { Metadata } from "next";
import { requireUser } from "@dmitra088/nextshop-web-kit/auth/server";
import { getCheckout } from "@dmitra088/nextshop-web-kit/server/checkout";
import { getOrdersFor } from "@dmitra088/nextshop-web-kit/server/orders";
import Breadcrumbs from "@dmitra088/nextshop-web-kit/ui/breadcrumbs";
import { accountCrumb, addressKey, shippedAddresses } from "@/lib/account";

export const metadata: Metadata = { title: "Addresses" };

export default async function AddressesPage() {
  const { user } = await requireUser("/account/addresses");
  const [orders, checkout] = await Promise.all([getOrdersFor(user.email), getCheckout()]);
  // Every address used at checkout or on a past order, most recent first, without duplicates.
  const addresses = shippedAddresses(checkout.address, orders);

  return (
    <>
      <Breadcrumbs parents={[accountCrumb]} current="Addresses" />
      <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Addresses</h1>
      <p className="text-muted mt-1 mb-6 text-[14px]">Addresses you&apos;ve shipped to. Add a new one during checkout.</p>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {addresses.map((address, i) => (
          <li key={addressKey(address)} className="card p-5 text-[14px] leading-[1.65]">
            {i === 0 && <p className="label-mono mb-2">Most recent</p>}
            <p className="font-semibold">{address.name}</p>
            <p className="text-muted">
              {address.line1}
              <br />
              {address.city} {address.postcode}
              <br />
              {address.phone}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
