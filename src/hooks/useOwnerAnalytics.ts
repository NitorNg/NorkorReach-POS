import React from "react";
import supabase from "../supabaseClient";
import type {
  AnalyticsCategoryMeta,
  AnalyticsDateRange,
  AnalyticsOrderRecord,
  AnalyticsPreset,
  AnalyticsProductMeta,
  InventoryItem,
  OrderPaymentLine,
  PaymentMethod,
  QrBank,
  SplitTenderMethod,
} from "../types";
import {
  computeOwnerAnalytics,
  resolveAnalyticsWindow,
  resolvePresetDateRange,
} from "../utils/analytics";
import { getStockStatus } from "../utils/inventory";

const ORDER_PAGE_SIZE = 1000;
const MAX_ORDER_PAGES = 20;

interface UseOwnerAnalyticsOptions {
  enabled: boolean;
}

async function fetchOrdersInRange(
  startIso: string,
  endIso: string
): Promise<AnalyticsOrderRecord[]> {
  const allRows: AnalyticsOrderRecord[] = [];

  for (let page = 0; page < MAX_ORDER_PAGES; page++) {
    const from = page * ORDER_PAGE_SIZE;
    const to = from + ORDER_PAGE_SIZE - 1;

    const { data, error } = await supabase
      .from("orders")
      .select(
        `
        order_id,
        created_at,
        total,
        is_completed,
        payment_method,
        qr_bank,
        cash_received,
        change_given,
        qr_amount,
        order_payments(
          method,
          amount
        ),
        order_items(
          product_id,
          name,
          price,
          quantity,
          sugar
        )
      `
      )
      .gte("created_at", startIso)
      .lte("created_at", endIso)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      throw new Error(error.message || "Failed to load orders");
    }
    if (!data || data.length === 0) break;

    for (const row of data) {
      allRows.push({
        order_id: row.order_id,
        created_at: row.created_at,
        total: Number(row.total) || 0,
        is_completed: Boolean(row.is_completed),
        payment_method: (row.payment_method as PaymentMethod | null) ?? null,
        qr_bank: (row.qr_bank as QrBank | null) ?? null,
        cash_received:
          row.cash_received != null ? Number(row.cash_received) : null,
        change_given:
          row.change_given != null ? Number(row.change_given) : null,
        qr_amount: row.qr_amount != null ? Number(row.qr_amount) : null,
        order_payments: (row.order_payments ?? []).map(
          (p): OrderPaymentLine => ({
            method: p.method as SplitTenderMethod,
            amount: Number(p.amount) || 0,
          })
        ),
        order_items: (row.order_items ?? []).map((item) => ({
          product_id: item.product_id ?? null,
          name: item.name ?? "",
          price: Number(item.price) || 0,
          quantity: Number(item.quantity) || 0,
          sugar: item.sugar != null ? Number(item.sugar) : null,
        })),
      });
    }

    if (data.length < ORDER_PAGE_SIZE) break;
  }

  return allRows;
}

export function useOwnerAnalytics({ enabled }: UseOwnerAnalyticsOptions) {
  const [preset, setPresetState] = React.useState<AnalyticsPreset>("7d");
  const [dateRange, setDateRangeState] = React.useState<AnalyticsDateRange>(
    () => resolvePresetDateRange("7d")
  );
  const [allOrders, setAllOrders] = React.useState<AnalyticsOrderRecord[]>([]);
  const [products, setProducts] = React.useState<AnalyticsProductMeta[]>([]);
  const [categories, setCategories] = React.useState<AnalyticsCategoryMeta[]>(
    []
  );
  const [inventory, setInventory] = React.useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = React.useState<string | null>(null);

  const hasLoadedOnceRef = React.useRef(false);

  const window = React.useMemo(
    () => resolveAnalyticsWindow(preset, dateRange),
    [preset, dateRange]
  );

  const selectPreset = React.useCallback(
    (nextPreset: Exclude<AnalyticsPreset, "custom">) => {
      setPresetState(nextPreset);
      setDateRangeState(resolvePresetDateRange(nextPreset));
    },
    []
  );

  const selectCustomRange = React.useCallback((nextRange: AnalyticsDateRange) => {
    if (!nextRange.startDate && !nextRange.endDate) {
      setPresetState("7d");
      setDateRangeState(resolvePresetDateRange("7d"));
      return;
    }
    setPresetState("custom");
    setDateRangeState({
      startDate: nextRange.startDate ? new Date(nextRange.startDate) : null,
      endDate: nextRange.endDate
        ? new Date(nextRange.endDate)
        : nextRange.startDate
          ? new Date(nextRange.startDate)
          : null,
    });
  }, []);

  const fetchAll = React.useCallback(async () => {
    if (!enabled) return;

    if (hasLoadedOnceRef.current) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const [ordersData, productsRes, categoriesRes, inventoryRes] =
        await Promise.all([
          fetchOrdersInRange(window.prevStartIso, window.endIso),
          supabase.from("products").select("id, name, category_id, active"),
          supabase
            .from("category")
            .select("id, name, order")
            .order("order", { ascending: true }),
          supabase
            .from("inventory_items")
            .select("*")
            .order("quantity", { ascending: true }),
        ]);

      if (productsRes.error) {
        throw new Error(productsRes.error.message || "Failed to load products");
      }
      if (categoriesRes.error) {
        throw new Error(
          categoriesRes.error.message || "Failed to load categories"
        );
      }
      if (inventoryRes.error) {
        throw new Error(
          inventoryRes.error.message || "Failed to load inventory"
        );
      }

      setAllOrders(ordersData);
      setProducts(
        (productsRes.data ?? []).map((p) => ({
          id: p.id,
          name: p.name,
          category_id: p.category_id,
          active: Boolean(p.active ?? true),
        }))
      );
      setCategories(
        (categoriesRes.data ?? []).map((c) => ({
          id: c.id,
          name: c.name,
          order: c.order,
        }))
      );
      setInventory(inventoryRes.data ?? []);
      setLastSyncedAt(new Date().toISOString());
      hasLoadedOnceRef.current = true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load dashboard data.";
      console.error("Owner analytics fetch failed:", err);
      setError(message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [enabled, window.prevStartIso, window.endIso]);

  React.useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const summary = React.useMemo(
    () =>
      computeOwnerAnalytics({
        window,
        allOrders,
        products,
        categories,
      }),
    [window, allOrders, products, categories]
  );

  const stockExceptions = React.useMemo(() => {
    const flagged = inventory.filter((item) => getStockStatus(item) !== "in_stock");
    return flagged.sort((a, b) => {
      const aOut = getStockStatus(a) === "out" ? 0 : 1;
      const bOut = getStockStatus(b) === "out" ? 0 : 1;
      if (aOut !== bOut) return aOut - bOut;
      return a.quantity - b.quantity;
    });
  }, [inventory]);

  const outOfStockCount = React.useMemo(
    () => stockExceptions.filter((item) => getStockStatus(item) === "out").length,
    [stockExceptions]
  );

  const lowStockCount = React.useMemo(
    () => stockExceptions.filter((item) => getStockStatus(item) === "low").length,
    [stockExceptions]
  );

  return {
    preset,
    dateRange,
    selectPreset,
    selectCustomRange,
    summary,
    stockExceptions,
    outOfStockCount,
    lowStockCount,
    totalInventoryCount: inventory.length,
    isLoading,
    isRefreshing,
    error,
    lastSyncedAt,
    refetch: fetchAll,
  };
}
