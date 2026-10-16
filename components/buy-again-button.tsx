"use client";

import { useActionState } from "react";
import SubmitButton from "@dmitra088/nextshop-web-kit/ui/submit-button";
import Toast from "@dmitra088/nextshop-web-kit/ui/toast";
import { buyAgain } from "@/lib/actions";

/**
 * The orders list's "Buy again" on a delivered order (OrderCard's `buyAgain` slot): puts the order's items back in the
 * cart and confirms with the design's toast, whose "View cart" crosses to the checkout zone.
 */
export default function BuyAgainButton({ orderId }: { orderId: string }) {
  const [state, formAction] = useActionState(buyAgain, null);

  return (
    <form action={formAction}>
      <input type="hidden" name="orderId" value={orderId} />
      <SubmitButton pendingLabel="Adding…" className="btn btn-secondary btn-sm border-line-3 font-medium">
        Buy again<span className="sr-only"> from order {orderId}</span>
      </SubmitButton>
      {state && <Toast key={state.at} text={state.text} ctaLabel="View cart" ctaHref="/cart" />}
    </form>
  );
}
