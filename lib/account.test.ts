import { describe, expect, it } from "vitest";
import { DEMO_ADDRESS, seedOrdersFor, type Order } from "@dmitra088/nextshop-web-kit/commerce/orders";
import {
  isRefundMethod,
  isReturnReason,
  parseReturnValue,
  returnableCount,
  returnableItems,
  returnValue,
  shippedAddresses,
} from "./account";

const EMAIL = "shopper@example.com";

const placed = (overrides: Partial<Order>): Order => ({
  ...seedOrdersFor(EMAIL)[0],
  id: "1002",
  placedAt: "2026-10-01",
  ...overrides,
});

describe("returnableItems", () => {
  it("lists every item on delivered orders only, with the value the form submits", () => {
    const items = returnableItems(seedOrdersFor(EMAIL));
    // 1001 is delivered (two items); 0994 is still in transit.
    expect(items.map(({ value }) => value)).toEqual(["1001:1", "1001:15"]);
    expect(items[0].item.name).toBe("Studio Over-Ear Monitor, matte black");
  });

  it("counts units, not lines, for the overview tile", () => {
    const multi = placed({
      status: "delivered",
      items: [
        { productId: "2", name: "Everyday Wireless Earbuds, 2nd gen", qty: 3, price: 89 },
        { productId: "3", name: "Open-Back Reference Headphone", qty: 1, price: 459 },
      ],
    });
    expect(returnableCount([multi, ...seedOrdersFor(EMAIL)])).toBe(6);
    expect(returnableCount([])).toBe(0);
  });
});

describe("returnValue / parseReturnValue", () => {
  it("round-trips an order number and product id", () => {
    expect(parseReturnValue(returnValue("1001", "15"))).toEqual({ orderId: "1001", productId: "15" });
    expect(parseReturnValue("0994:6")).toEqual({ orderId: "0994", productId: "6" });
  });

  it("rejects anything else a form post might carry", () => {
    for (const value of ["", "1001", "1001:", ":15", "abc:15", "1001:15:extra", "1001: 15", "#1001:15"]) {
      expect(parseReturnValue(value), value).toBeUndefined();
    }
  });
});

describe("return form fields", () => {
  it("accepts only the listed reasons and refund methods", () => {
    expect(isReturnReason("Doesn't fit")).toBe(true);
    expect(isReturnReason("")).toBe(false);
    expect(isReturnReason("Something else")).toBe(false);
    expect(isRefundMethod("original")).toBe(true);
    expect(isRefundMethod("credit")).toBe(true);
    expect(isRefundMethod("cash")).toBe(false);
  });
});

describe("shippedAddresses", () => {
  const other = { name: "Arjun Rao", line1: "12 MG Road", city: "Pune", postcode: "411001", phone: "+91 90000 00000" };

  it("puts the checkout address first and drops repeats, ignoring letter case", () => {
    const orders = [placed({ shipTo: other }), ...seedOrdersFor(EMAIL)];
    const shouting = { ...DEMO_ADDRESS, name: DEMO_ADDRESS.name.toUpperCase() };
    expect(shippedAddresses(shouting, orders)).toEqual([shouting, other]);
  });

  it("falls back to the orders' addresses without a checkout address", () => {
    expect(shippedAddresses(undefined, seedOrdersFor(EMAIL))).toEqual([DEMO_ADDRESS]);
    expect(shippedAddresses(undefined, [])).toEqual([]);
  });
});
