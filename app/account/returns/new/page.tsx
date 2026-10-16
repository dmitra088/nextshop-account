import type { Metadata } from "next";
import { requireUser } from "@dmitra088/nextshop-web-kit/auth/server";
import { getOrdersFor } from "@dmitra088/nextshop-web-kit/server/orders";
import Breadcrumbs from "@dmitra088/nextshop-web-kit/ui/breadcrumbs";
import SubmitButton from "@dmitra088/nextshop-web-kit/ui/submit-button";
import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import { startReturn } from "@/lib/actions";
import {
  accountCrumb,
  REFUND_OPTIONS,
  RETURN_REASON_ERROR,
  RETURN_REASONS,
  RETURN_STEPS,
  returnableItems,
} from "@/lib/account";

export const metadata: Metadata = { title: "Start a return" };

type NewReturnPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const legend = "pb-3 text-[16px] font-semibold";
// The option card. As in the design, its own text stays at the inherited 16px/normal and only the content inside is
// 14px, so a row is exactly as tall as its content plus padding.
const option =
  "flex cursor-pointer items-center gap-3 rounded-[5px] border border-line-2 bg-card px-4 py-3.5 has-checked:border-[1.5px] has-checked:border-ink";
// A native radio drawn as the design's dot: a 1.5px ring, filled to a 5px ink ring when chosen (as on checkout's
// payment step).
const radio =
  "size-[17px] flex-none cursor-pointer appearance-none rounded-full border-[1.5px] border-line-4 checked:border-[5px] checked:border-ink";

export default async function NewReturnPage({ searchParams }: NewReturnPageProps) {
  const params = await searchParams;
  const orderParam = first(params.order);
  const itemParam = first(params.item);
  // Signing in again comes back to the same preselected item.
  const preselect = new URLSearchParams({
    ...(orderParam ? { order: orderParam } : {}),
    ...(itemParam ? { item: itemParam } : {}),
  }).toString();
  const { user } = await requireUser(`/account/returns/new${preselect ? `?${preselect}` : ""}`);

  const options = returnableItems(await getOrdersFor(user.email));
  const preselected =
    options.find(({ order, item }) => order.id === orderParam && (!itemParam || item.productId === itemParam))?.value ??
    options[0]?.value;
  // startReturn sends the form back with ?error=reason when no reason was chosen.
  const reasonError = first(params.error) === "reason";

  return (
    <>
      <Breadcrumbs parents={[accountCrumb, { label: "Returns", href: "/account/returns" }]} current="Start a return" />
      <div className="flex max-w-[640px] flex-col gap-[22px]">
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Start a return</h1>

        {/* The account zone's only nested flow gets a reduced step meter: the steps as one short form. */}
        <ol aria-label="Return steps" className="text-muted flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
          {RETURN_STEPS.map((step, i) => (
            <li key={step} className="flex items-center gap-[9px]">
              <span
                aria-hidden="true"
                className="border-line-4 flex size-5 items-center justify-center rounded-full border text-[11px]"
              >
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>

        {options.length === 0 ? (
          <p className="text-muted text-[14px]">
            Nothing is eligible for return right now.{" "}
            <ZoneLink href="/account/orders" className="text-accent underline">
              Back to your orders
            </ZoneLink>
          </p>
        ) : (
          <form action={startReturn} className="flex flex-col gap-[30px]">
            <fieldset>
              <legend className={legend}>1 · {RETURN_STEPS[0]}</legend>
              <div className="flex flex-col gap-2.5">
                {options.map(({ value, order, item }, index) => (
                  <label key={`${index}-${value}`} className={`${option} min-h-14`}>
                    <input
                      type="radio"
                      name="item"
                      value={value}
                      defaultChecked={value === preselected}
                      required
                      className={radio}
                    />
                    {/* One 14px/1.45 block with a <br>, as in the design: the 13px line keeps the 14px strut. */}
                    <span className="min-w-0 flex-1 text-[14px] leading-[1.45]">
                      <span className="font-medium">{item.name}</span>
                      <br />
                      <span className="text-muted text-[13px]">Order {order.id}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className={legend}>2 · {RETURN_STEPS[1]}</legend>
              <label htmlFor="return-reason" className="field-label">
                Reason for return
              </label>
              {/* Validated by startReturn, which answers with the design's message rather than a browser tooltip. */}
              <select
                id="return-reason"
                name="reason"
                defaultValue=""
                aria-invalid={reasonError || undefined}
                aria-describedby={reasonError ? "return-error" : undefined}
                className="input min-h-11"
              >
                <option value="" disabled>
                  Select a reason
                </option>
                {RETURN_REASONS.map((reason) => (
                  <option key={reason}>{reason}</option>
                ))}
              </select>
            </fieldset>

            <fieldset>
              <legend className={legend}>3 · {RETURN_STEPS[2]}</legend>
              <div className="flex flex-col gap-2.5">
                {REFUND_OPTIONS.map((refund, i) => (
                  <label key={refund.value} className={`${option} min-h-12`}>
                    <input
                      type="radio"
                      name="refund"
                      value={refund.value}
                      defaultChecked={i === 0}
                      className={radio}
                    />
                    <span className="text-[14px]">{refund.label}</span>
                    <span className="text-subtle ml-auto text-[12px]">{refund.note}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {reasonError && (
              <p
                id="return-error"
                role="status"
                className="bg-deal-soft text-deal rounded px-3.5 py-3 text-[13px] leading-normal"
              >
                {RETURN_REASON_ERROR}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-5">
              <ZoneLink href="/account/returns" className="text-muted hover:text-ink py-2.5 text-[13.5px]">
                Cancel
              </ZoneLink>
              <SubmitButton pendingLabel="Submitting…" className="btn btn-primary ml-auto">
                Submit return
              </SubmitButton>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
