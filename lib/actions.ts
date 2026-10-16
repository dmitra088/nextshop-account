"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@dmitra088/nextshop-web-kit/auth/server";
import { clampQty, MAX_QTY, sameLine, type CartLine } from "@dmitra088/nextshop-web-kit/commerce/cart";
import { getProduct, shortName, type Product } from "@dmitra088/nextshop-web-kit/commerce/catalog";
import { getCartLines, writeCartLines } from "@dmitra088/nextshop-web-kit/server/cart";
import { clearCheckout } from "@dmitra088/nextshop-web-kit/server/checkout";
import { getOrderFor } from "@dmitra088/nextshop-web-kit/server/orders";
import { getWishlistIds, writeWishlistIds } from "@dmitra088/nextshop-web-kit/server/wishlist";
import { isRefundMethod, isReturnReason, parseReturnValue } from "./account";

// Server Actions are public POST endpoints whatever page renders them, so each one checks the session itself (the
// proxy only saw a cookie) and re-validates every field it reads.

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
};

/**
 * Submits the start-return form. The item has to be on one of the signed-in shopper's own delivered orders; a missing
 * reason sends them back to the form with the design's error, keeping the item they picked.
 */
export async function startReturn(formData: FormData) {
  const session = await requireUser("/account/returns/new");
  const selected = parseReturnValue(text(formData, "item"));
  const order = selected ? await getOrderFor(selected.orderId, session.user.email) : undefined;
  const item = order?.items.find((candidate) => candidate.productId === selected?.productId);
  if (!order || !item || order.status !== "delivered") redirect("/account/returns/new");

  const backToForm = (error?: string) =>
    `/account/returns/new?${new URLSearchParams({ order: order.id, item: item.productId, ...(error ? { error } : {}) })}`;
  if (!isReturnReason(text(formData, "reason"))) redirect(backToForm("reason"));
  if (!isRefundMethod(text(formData, "refund"))) redirect(backToForm());

  // Returns aren't stored in the demo (Phase 2's order service takes them over); the returns page confirms the request.
  redirect(`/account/returns?started=${order.id}`);
}

export type WishlistToggle = { saved: boolean } | null;

/** Saves or removes one product. Resolves to whether it's saved now, or null for an unknown product. */
export async function toggleWishlist(formData: FormData): Promise<WishlistToggle> {
  await requireUser("/account/wishlist");
  const productId = text(formData, "productId");
  if (!getProduct(productId)) return null;

  const ids = await getWishlistIds();
  const stored = await writeWishlistIds(
    ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId]
  );
  return { saved: stored.includes(productId) };
}

/** Sign-out's first step (docs/contracts.md §6): forget this device's checkout progress before the session goes. */
export async function clearCheckoutProgress() {
  await requireUser("/account");
  await clearCheckout();
}

/** The toast a "Buy again" button shows; `at` re-keys it so the same message can show twice. */
export type BuyAgainState = { text: string; at: number } | null;

/**
 * "Buy again" on a delivered order: adds every item back to the cart in its colour and quantity, as the design does,
 * merging with lines already there. The toast names the last item added, like the design's run of add-to-cart flashes.
 */
export async function buyAgain(_state: BuyAgainState, formData: FormData): Promise<BuyAgainState> {
  const session = await requireUser("/account/orders");
  const order = await getOrderFor(text(formData, "orderId"), session.user.email);
  if (!order || order.status !== "delivered") return null;

  const lines = await getCartLines();
  const wanted: { line: CartLine; product: Product }[] = [];
  for (const item of order.items) {
    const product = getProduct(item.productId);
    if (!product) continue;
    // The storefront's add to cart picks the first colour when none is given, so lines merge the same way.
    const colour = product.colours?.find((option) => option.name === item.colour)?.name ?? product.colours?.[0]?.name;
    const line: CartLine = { productId: product.id, qty: clampQty(item.qty), ...(colour ? { colour } : {}) };
    const existing = lines.find((other) => sameLine(other, line));
    if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + line.qty);
    else lines.push(line);
    wanted.push({ line, product });
  }
  if (!wanted.length) return null;

  // writeCartLines keeps the cart under its line cap and cookie budget, dropping the newest lines first.
  const stored = await writeCartLines(lines);
  const added = wanted.filter(({ line }) => stored.some((other) => sameLine(other, line)));
  const last = added.at(-1);
  return { text: last ? `${shortName(last.product)} added to cart` : "Your cart is full", at: Date.now() };
}
