import { describe, expect, it } from "vitest";
import type { Order } from "../../types";
import {
  applyOrderSettlement,
  getClearableCompletedOrderIds,
  isPendingPaymentOrder,
  mergeTodayAndPendingOrders,
  normalizeCustomerNote,
  removeOrderById,
} from "../orders";

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    order_id: "ord-1",
    created_at: "2027-01-02T03:00:00.000Z",
    total: 22000,
    order_number: 4,
    is_completed: false,
    payment_method: "pending",
    qr_bank: null,
    cash_received: null,
    change_given: null,
    qr_amount: null,
    customer_note: null,
    order_items: [
      { name: "Iced Latte", price: 10000, quantity: 1, sugar: 50 },
      { name: "Iced Matcha", price: 12000, quantity: 1, sugar: 75 },
    ],
    ...overrides,
  };
}

describe("pending orders invariants", () => {
  it("never includes unpaid pending orders in clearable completed IDs", () => {
    const orders: Order[] = [
      makeOrder({ order_id: "unpaid-served", is_completed: true, payment_method: "pending" }),
      makeOrder({ order_id: "unpaid-active", is_completed: false, payment_method: "pending" }),
      makeOrder({ order_id: "paid-served", is_completed: true, payment_method: "cash" }),
      makeOrder({ order_id: "paid-active", is_completed: false, payment_method: "qr", qr_bank: "aba" }),
    ];

    expect(isPendingPaymentOrder(orders[0])).toBe(true);
    expect(getClearableCompletedOrderIds(orders)).toEqual(["paid-served"]);
  });

  it("merges cross-day pending orders with today's orders without duplicates", () => {
    const todayOrder = makeOrder({
      order_id: "today-1",
      created_at: "2027-01-02T04:00:00.000Z",
      payment_method: "pending",
    });
    const yesterdayPending = makeOrder({
      order_id: "yesterday-1",
      created_at: "2027-01-01T10:00:00.000Z",
      payment_method: "pending",
      customer_note: "Bong Dara",
    });

    const merged = mergeTodayAndPendingOrders(
      [todayOrder],
      [todayOrder, yesterdayPending]
    );
    expect(merged.map((o) => o.order_id)).toEqual(["today-1", "yesterday-1"]);
  });

  it("settles pending orders into ABA, Mixed, or 0៛ Staff while preserving served status", () => {
    const pending = makeOrder({ is_completed: false });

    const settledMixed = applyOrderSettlement(pending, {
      payment_method: "mixed",
      qr_bank: "aba",
      cash_received: 10000,
      change_given: 0,
      qr_amount: 12000,
    });
    expect(settledMixed.payment_method).toBe("mixed");
    expect(settledMixed.total).toBe(22000);
    expect(settledMixed.cash_received).toBe(10000);
    expect(settledMixed.qr_amount).toBe(12000);
    expect(settledMixed.is_completed).toBe(false);

    const settledStaff = applyOrderSettlement(pending, {
      payment_method: "staff",
      qr_bank: null,
      cash_received: null,
      change_given: null,
      qr_amount: null,
    });
    expect(settledStaff.payment_method).toBe("staff");
    expect(settledStaff.total).toBe(0);
    expect(settledStaff.order_items.every((i) => i.price === 0)).toBe(true);
  });

  it("normalizes empty/whitespace customer notes to null", () => {
    expect(normalizeCustomerNote("  Bong Dara  ")).toBe("Bong Dara");
    expect(normalizeCustomerNote("   ")).toBeNull();
    expect(normalizeCustomerNote(null)).toBeNull();
  });

  it("removes only the targeted order by ID without mutating remaining orders", () => {
    const o1 = makeOrder({ order_id: "o-1" });
    const o2 = makeOrder({ order_id: "o-2" });
    expect(removeOrderById([o1, o2], "o-1")).toEqual([o2]);
    expect(removeOrderById([o1, o2], "missing")).toEqual([o1, o2]);
  });
});
