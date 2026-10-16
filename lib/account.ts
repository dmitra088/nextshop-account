// The account zone's pure logic: what the returns screens list, what a return form may submit, and which addresses the
// shopper has used. No cookies or sessions here, so it's unit-tested directly (lib/account.test.ts).

import type { Address } from "@dmitra088/nextshop-web-kit/commerce/checkout";
import type { Order, OrderItem } from "@dmitra088/nextshop-web-kit/commerce/orders";
import type { Crumb } from "@dmitra088/nextshop-web-kit/ui/breadcrumbs";

/** Breadcrumb parent for every page under /account (the design writes it in sentence case). */
export const accountCrumb: Crumb = { label: "My account", href: "/account" };

/** One item on a delivered order, as the returns pages list it. `value` is what the start-return form submits. */
export type ReturnableItem = { order: Order; item: OrderItem; value: string };

/** "1001:15": an order number and one of its product ids. */
export const returnValue = (orderId: string, productId: string) => `${orderId}:${productId}`;

/** The reverse of returnValue, for a value read back from a form post. */
export function parseReturnValue(value: string): { orderId: string; productId: string } | undefined {
  const match = /^(\d{1,12}):([^:\s]{1,64})$/.exec(value);
  return match ? { orderId: match[1], productId: match[2] } : undefined;
}

/** Every item on a delivered order, in the orders' order (newest first). Delivered items can be returned for 30 days. */
export function returnableItems(orders: readonly Order[]): ReturnableItem[] {
  return orders
    .filter((order) => order.status === "delivered")
    .flatMap((order) => order.items.map((item) => ({ order, item, value: returnValue(order.id, item.productId) })));
}

/** Units eligible for return, for the overview's "Eligible to return" tile. */
export const returnableCount = (orders: readonly Order[]) =>
  returnableItems(orders).reduce((sum, { item }) => sum + item.qty, 0);

export const RETURN_STEPS = ["Choose an item", "Tell us why", "Choose a refund"] as const;

export const RETURN_REASONS = [
  "Changed my mind",
  "Arrived damaged or faulty",
  "Not as described",
  "Wrong item sent",
  "Doesn't fit",
] as const;

export type ReturnReason = (typeof RETURN_REASONS)[number];

export const isReturnReason = (value: string): value is ReturnReason =>
  (RETURN_REASONS as readonly string[]).includes(value);

export const REFUND_OPTIONS = [
  { value: "original", label: "Refund to original payment method", note: "3–5 days" },
  { value: "credit", label: "NextShop credit", note: "Instant" },
] as const;

export type RefundMethod = (typeof REFUND_OPTIONS)[number]["value"];

export const isRefundMethod = (value: string): value is RefundMethod =>
  REFUND_OPTIONS.some((option) => option.value === value);

/** The design's copy when the start-return form arrives without a reason. */
export const RETURN_REASON_ERROR = "Choose a reason so we can route the return.";

/** Identifies an address regardless of letter case, for de-duplicating and as a React key. */
export const addressKey = (address: Address) =>
  [address.name, address.line1, address.city, address.postcode, address.phone].join("|").toLowerCase();

/**
 * Every address the shopper has used, most recent first and without repeats: the one entered in an unfinished checkout,
 * then each order's ship-to address.
 */
export function shippedAddresses(checkoutAddress: Address | undefined, orders: readonly Order[]): Address[] {
  const all = [...(checkoutAddress ? [checkoutAddress] : []), ...orders.map((order) => order.shipTo)];
  return all.filter((address, i) => all.findIndex((other) => addressKey(other) === addressKey(address)) === i);
}
