import type { Metadata } from "next";
import { requireUser } from "@dmitra088/nextshop-web-kit/auth/server";
import { getWishlist } from "@dmitra088/nextshop-web-kit/server/wishlist";
import Breadcrumbs from "@dmitra088/nextshop-web-kit/ui/breadcrumbs";
import { accountCrumb } from "@/lib/account";
import WishlistItems from "./wishlist-items";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  await requireUser("/account/wishlist");
  // The `wishlist` cookie belongs to this browser; sign-out leaves it, like the cart.
  const products = await getWishlist();

  return (
    <>
      <Breadcrumbs parents={[accountCrumb]} current="Wishlist" />
      <h1 className="mb-[22px] text-[28px] font-semibold tracking-[-0.02em]">Wishlist</h1>
      <WishlistItems products={products} />
    </>
  );
}
