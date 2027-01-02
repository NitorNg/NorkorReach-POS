import type { Order, PaymentDetails } from "../types";

export function isPendingPaymentOrder(
  order: Pick<Order, "payment_method">
): boolean {
  return order.payment_method === "pending";
}

export function getClearableCompletedOrderIds(
  orders: readonly Order[]
): string[] {
  return orders
    .filter((o) => o.is_completed && !isPendingPaymentOrder(o))
    .map((o) => o.order_id);
}

export function mergeTodayAndPendingOrders(
  todayOrders: readonly Order[],
  openPendingOrders: readonly Order[]
): Order[] {
  const byId = new Map<string, Order>();
  for (const order of todayOrders) {
    byId.set(order.order_id, order);
  }
  for (const pending of openPendingOrders) {
    if (!byId.has(pending.order_id)) {
      byId.set(pending.order_id, pending);
    }
  }
  return Array.from(byId.values()).sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)
  );
}

export function applyOrderSettlement(
  order: Order,
  payment: PaymentDetails
): Order {
  const isStaff = payment.payment_method === "staff";
  return {
    ...order,
    total: isStaff ? 0 : order.total,
    payment_method: payment.payment_method,
    qr_bank: payment.qr_bank ?? null,
    cash_received: payment.cash_received ?? null,
    change_given: payment.change_given ?? null,
    qr_amount: payment.qr_amount ?? null,
    payments: payment.payments ?? [],
    order_items: isStaff
      ? order.order_items.map((item) => ({ ...item, price: 0 }))
      : order.order_items,
  };
}

export function normalizeCustomerNote(raw: string | null | undefined): string | null {
  const trimmed = (raw ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function removeOrderById(
  orders: readonly Order[],
  orderId: string
): Order[] {
  return orders.filter((order) => order.order_id !== orderId);
}
