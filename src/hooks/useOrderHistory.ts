import React from "react";
import supabase from "../supabaseClient";
import type {
  Order,
  OrderPaymentLine,
  PaymentDetails,
  PaymentMethod,
  QrBank,
  SplitTenderMethod,
} from "../types";
import {
  applyOrderSettlement,
  getClearableCompletedOrderIds,
  mergeTodayAndPendingOrders,
  normalizeCustomerNote,
  removeOrderById,
} from "../utils/orders";
import { isDemoMode } from "./useAuth";

interface Range {
  startDate: null | Date;
  endDate: null | Date;
}

const ORDER_SELECT_FIELDS = `
  order_id,
  created_at,
  total,
  order_number,
  is_completed,
  payment_method,
  qr_bank,
  cash_received,
  change_given,
  qr_amount,
  customer_note,
  order_payments(
    method,
    amount
  ),
  order_items(
    name,
    sugar,
    quantity,
    price
  )
`;

const TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Phnom_Penh",
  timeStyle: "short",
});

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Phnom_Penh",
  dateStyle: "full",
});

function readCompletedMap(): Record<string, string> {
  try {
    return JSON.parse(
      localStorage.getItem("order_completed_at_v1") || "{}"
    ) as Record<string, string>;
  } catch {
    return {};
  }
}

interface RawOrderRow {
  order_id: string;
  created_at: string;
  total: number;
  order_number: number | null;
  is_completed: boolean;
  payment_method: string | null;
  qr_bank: string | null;
  cash_received: number | null;
  change_given: number | null;
  qr_amount: number | null;
  customer_note: string | null;
  order_payments: Array<{
    method: string;
    amount: number;
  }> | null;
  order_items: Array<{
    name: string | null;
    sugar: number | null;
    quantity: number;
    price: number;
  }> | null;
}

function mapRawOrder(
  row: RawOrderRow,
  completedMap: Record<string, string>
): Order {
  return {
    order_id: row.order_id,
    created_at: row.created_at,
    total: row.total,
    order_number: row.order_number,
    is_completed: row.is_completed,
    completed_at: row.is_completed
      ? (completedMap[row.order_id] ?? row.created_at)
      : null,
    payment_method: (row.payment_method as PaymentMethod | null) ?? null,
    qr_bank: (row.qr_bank as QrBank | null) ?? null,
    cash_received:
      row.cash_received != null ? Number(row.cash_received) : null,
    change_given: row.change_given != null ? Number(row.change_given) : null,
    qr_amount: row.qr_amount != null ? Number(row.qr_amount) : null,
    customer_note: row.customer_note ?? null,
    payments: (row.order_payments ?? []).map(
      (p): OrderPaymentLine => ({
        method: p.method as SplitTenderMethod,
        amount: Number(p.amount) || 0,
      })
    ),
    order_items: (row.order_items ?? []).map((item) => ({
      name: item.name ?? "",
      sugar: item.sugar,
      quantity: item.quantity,
      price: item.price,
    })),
  };
}

function useOrderHistory() {
  const [orderList, setOrderList] = React.useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem("order_list");
      return saved ? (JSON.parse(saved) as Order[]) : [];
    } catch (error) {
      console.error("Failed to read cached orders:", error);
      return [];
    }
  });
  const [filterDate, setFilterDate] = React.useState(
    new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Phnom_Penh" })
  );
  const [range, setRange] = React.useState<Range>({
    startDate: null,
    endDate: null,
  });
  const [isRefetch, setIsRefetch] = React.useState(false);
  const [hiddenCompletedIds, setHiddenCompletedIds] = React.useState<string[]>(
    []
  );

  function syncCache(nextList: Order[]) {
    const isDefaultToday = !range.startDate && !range.endDate;
    if (isDefaultToday) {
      try {
        localStorage.setItem("order_list", JSON.stringify(nextList));
      } catch (storageError) {
        console.error("Failed to cache orders:", storageError);
      }
    }
  }

  const fetchOrderItems = React.useCallback(async () => {
    setIsRefetch(true);

    const isDefaultToday = !range.startDate && !range.endDate;
    const start = range.startDate ? new Date(range.startDate) : new Date();
    start.setHours(0, 0, 0, 0);

    const end = range.endDate ? new Date(range.endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    const rangeQuery = supabase
      .from("orders")
      .select(ORDER_SELECT_FIELDS)
      .order("created_at", { ascending: false })
      .gte("created_at", start.toISOString())
      .lte("created_at", end.toISOString());

    const pendingQuery = isDefaultToday
      ? supabase
          .from("orders")
          .select(ORDER_SELECT_FIELDS)
          .eq("payment_method", "pending")
          .order("created_at", { ascending: false })
      : null;

    try {
      const [rangeRes, pendingRes] = await Promise.all([
        rangeQuery,
        pendingQuery,
      ]);

      if (rangeRes.error || !rangeRes.data) {
        console.error("Failed to fetch orders:", rangeRes.error);
        return;
      }

      const completedMap = readCompletedMap();
      const mappedOrders = rangeRes.data.map((row) =>
        mapRawOrder(row, completedMap)
      );

      let finalOrders = mappedOrders;
      if (pendingRes && !pendingRes.error && pendingRes.data) {
        const mappedPending = pendingRes.data.map((row) =>
          mapRawOrder(row, completedMap)
        );
        finalOrders = mergeTodayAndPendingOrders(mappedOrders, mappedPending);
      }

      setOrderList(finalOrders);

      if (isDefaultToday) {
        try {
          localStorage.setItem("order_list", JSON.stringify(finalOrders));
        } catch (storageError) {
          console.error("Failed to cache orders:", storageError);
        }
      }
    } finally {
      setIsRefetch(false);
    }
  }, [range]);

  React.useEffect(() => {
    void fetchOrderItems();
  }, [fetchOrderItems]);

  const formatTime = React.useCallback((timestamp: string) => {
    return TIME_FORMATTER.format(new Date(timestamp));
  }, []);

  function formatDate(timestamp: string) {
    return DATE_FORMATTER.format(new Date(timestamp));
  }

  const grouped = orderList.reduce<Record<string, Order[]>>((box, current) => {
    const key = formatDate(current.created_at);
    if (!box[key]) {
      box[key] = [];
    }
    box[key].push(current);
    return box;
  }, {});

  const orderListFormatted = Object.entries(grouped);

  function prependOrder(newOrder: Order) {
    setOrderList((prev) => {
      const next = [newOrder, ...prev];
      syncCache(next);
      return next;
    });
  }

  async function toggleOrderComplete(orderId: string) {
    const target = orderList.find((o) => o.order_id === orderId);
    if (!target) return;
    const nextVal = !target.is_completed;
    const completedAt = nextVal ? new Date().toISOString() : null;

    const completedMap = readCompletedMap();
    if (nextVal && completedAt) {
      completedMap[orderId] = completedAt;
    } else {
      delete completedMap[orderId];
    }
    try {
      localStorage.setItem(
        "order_completed_at_v1",
        JSON.stringify(completedMap)
      );
    } catch (storageError) {
      console.error("Failed to save completion timestamp:", storageError);
    }

    setOrderList((prev) => {
      const next = prev.map((o) =>
        o.order_id === orderId
          ? { ...o, is_completed: nextVal, completed_at: completedAt }
          : o
      );
      syncCache(next);
      return next;
    });

    const { error } = await supabase
      .from("orders")
      .update({ is_completed: nextVal })
      .eq("order_id", orderId);

    if (error) {
      console.error("Failed to update order status:", error);
    }
  }

  async function updateOrderNumber(
    orderId: string,
    orderNumber: number | null
  ) {
    setOrderList((prev) => {
      const next = prev.map((o) =>
        o.order_id === orderId ? { ...o, order_number: orderNumber } : o
      );
      syncCache(next);
      return next;
    });

    const { error } = await supabase
      .from("orders")
      .update({ order_number: orderNumber })
      .eq("order_id", orderId);

    if (error) {
      console.error("Failed to update order number:", error);
    }
  }

  async function updateOrderNote(orderId: string, rawNote: string | null) {
    const normalized = normalizeCustomerNote(rawNote);
    setOrderList((prev) => {
      const next = prev.map((o) =>
        o.order_id === orderId ? { ...o, customer_note: normalized } : o
      );
      syncCache(next);
      return next;
    });

    const { error } = await supabase
      .from("orders")
      .update({ customer_note: normalized })
      .eq("order_id", orderId);

    if (error) {
      console.error("Failed to update customer note:", error);
    }
  }

  async function settlePendingOrder(orderId: string, payment: PaymentDetails) {
    const isStaff = payment.payment_method === "staff";

    setOrderList((prev) => {
      const next = prev.map((o) =>
        o.order_id === orderId ? applyOrderSettlement(o, payment) : o
      );
      syncCache(next);
      return next;
    });

    const updatePayload = {
      payment_method: payment.payment_method,
      qr_bank: payment.qr_bank ?? null,
      cash_received: payment.cash_received ?? null,
      change_given: payment.change_given ?? null,
      qr_amount: payment.qr_amount ?? null,
      ...(isStaff ? { total: 0 } : {}),
    };

    const { error } = await supabase
      .from("orders")
      .update(updatePayload)
      .eq("order_id", orderId);

    if (error) {
      console.error("Failed to settle pending order:", error);
      return;
    }

    if (isStaff) {
      const { error: itemsErr } = await supabase
        .from("order_items")
        .update({ price: 0 })
        .eq("order_id", orderId);
      if (itemsErr) {
        console.error("Failed to zero staff order items:", itemsErr);
      }
    }

    const paymentLines = payment.payments ?? [];
    if (paymentLines.length > 0) {
      const { error: payErr } = await supabase.from("order_payments").insert(
        paymentLines.map((line) => ({
          order_id: orderId,
          method: line.method,
          amount: line.amount,
        }))
      );
      if (payErr) {
        console.error("Failed to insert settled order payments:", payErr);
      }
    }
  }

  async function deleteOrder(
    orderId: string
  ): Promise<{ ok: boolean; error?: string }> {
    if (!isDemoMode) {
      const { data, error } = await supabase.rpc("delete_order_as_owner", {
        target_order_id: orderId,
      });

      if (error) {
        console.error("Failed to delete order:", error);
        return {
          ok: false,
          error: error.message || "Unable to delete order.",
        };
      }

      if (data !== true) {
        return {
          ok: false,
          error: "Order was already removed or could not be found.",
        };
      }
    }

    const completedMap = readCompletedMap();
    if (completedMap[orderId]) {
      delete completedMap[orderId];
      try {
        localStorage.setItem(
          "order_completed_at_v1",
          JSON.stringify(completedMap)
        );
      } catch (storageError) {
        console.error("Failed to prune completion timestamp:", storageError);
      }
    }

    setOrderList((prev) => {
      const next = removeOrderById(prev, orderId);
      syncCache(next);
      return next;
    });
    setHiddenCompletedIds((prev) => prev.filter((id) => id !== orderId));

    return { ok: true };
  }

  function clearCompletedFromQueue() {
    const doneIds = getClearableCompletedOrderIds(orderList);
    setHiddenCompletedIds((prev) => [...new Set([...prev, ...doneIds])]);
  }

  const queueOrders = React.useMemo(
    () => orderList.filter((o) => !hiddenCompletedIds.includes(o.order_id)),
    [orderList, hiddenCompletedIds]
  );

  return {
    range,
    setRange,
    orderList,
    queueOrders,
    formatTime,
    formatDate,
    filterDate,
    setFilterDate,
    isRefetch,
    refetch: fetchOrderItems,
    orderListFormatted,
    prependOrder,
    toggleOrderComplete,
    updateOrderNumber,
    updateOrderNote,
    settlePendingOrder,
    deleteOrder,
    clearCompletedFromQueue,
  };
}

export default useOrderHistory;
