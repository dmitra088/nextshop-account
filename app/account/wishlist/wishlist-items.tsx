"use client";

import { useState } from "react";
import type { Product } from "@dmitra088/nextshop-web-kit/commerce/catalog";
import ProductCard from "@dmitra088/nextshop-web-kit/ui/product-card";
import SubmitButton from "@dmitra088/nextshop-web-kit/ui/submit-button";
import Toast from "@dmitra088/nextshop-web-kit/ui/toast";
import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import { toggleWishlist } from "@/lib/actions";

/**
 * The saved products, each with "Remove", and the empty state. Removing re-renders the page without the product, so
 * the design's "Removed from wishlist" toast lives here, above the items, where it outlives the one that went (and the
 * list itself, when it was the last).
 */
export default function WishlistItems({ products }: { products: Product[] }) {
  const [toast, setToast] = useState<{ text: string; at: number } | null>(null);

  async function remove(formData: FormData) {
    const result = await toggleWishlist(formData);
    if (result) setToast({ text: result.saved ? "Saved to wishlist" : "Removed from wishlist", at: Date.now() });
  }

  return (
    <>
      {products.length > 0 ? (
        // ProductGrid's columns and gaps (2 / 3 / 4 at mobile / sm / lg), with a Remove link under each card.
        <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 lg:gap-[22px]">
          {products.map((product) => (
            <li key={product.id} className="flex flex-col gap-2.5">
              <ProductCard product={product} compact />
              {/* flex: the button sits as a flex item, as in the design, not on a 16px line box that adds 4px. */}
              <form action={remove} className="flex">
                <input type="hidden" name="productId" value={product.id} />
                <SubmitButton
                  pendingLabel="Removing…"
                  className="text-muted hover:text-ink cursor-pointer text-[13px] underline"
                >
                  Remove<span className="sr-only"> {product.name}</span>
                </SubmitButton>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted text-[14px] leading-[1.65]">
          Nothing saved yet. Use &ldquo;Save to wishlist&rdquo; on any product to keep it here.{" "}
          <ZoneLink href="/#departments" className="text-accent underline">
            Browse departments
          </ZoneLink>
        </p>
      )}
      {toast && <Toast key={toast.at} text={toast.text} ctaLabel="View wishlist" ctaHref="/account/wishlist" />}
    </>
  );
}
