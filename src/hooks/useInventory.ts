import React from "react";
import supabase from "../supabaseClient";

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  low_threshold: number;
  updated_at: string;
}

export type StockStatus = "out" | "low" | "in_stock";

export interface NewInventoryItemInput {
  name: string;
  category: string;
  quantity: number | string;
  unit: string;
  lowThreshold: number | string;
}

export function getStockStatus(item: InventoryItem): StockStatus {
  const qty = Number(item.quantity ?? 0);
  const threshold = Number(item.low_threshold ?? 0);
  if (qty <= 0) return "out";
  if (qty <= threshold) return "low";
  return "in_stock";
}

export function formatShortDate(timestamp?: string | null): string {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  const now = new Date();
  const fmtDay = (d: Date) =>
    d.toLocaleDateString("en-CA", { timeZone: "Asia/Phnom_Penh" });

  if (fmtDay(date) === fmtDay(now)) return "Today";
  return date.toLocaleDateString("en-US", {
    timeZone: "Asia/Phnom_Penh",
    month: "short",
    day: "numeric",
  });
}

export function formatLastUpdatedHeader(timestamp?: string | null): string {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  const dayLabel = formatShortDate(timestamp);
  const timeLabel = date.toLocaleTimeString("en-US", {
    timeZone: "Asia/Phnom_Penh",
    hour: "numeric",
    minute: "2-digit",
  });
  return `${dayLabel}, ${timeLabel}`;
}

export default function useInventory() {
  const [items, setItems] = React.useState<InventoryItem[]>(() => {
    try {
      const saved = localStorage.getItem("inventory_items_v1");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = React.useState(false);

  const fetchInventory = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("inventory_items")
        .select("*")
        .order("updated_at", { ascending: false });

      if (!error && data) {
        setItems(data);
        try {
          localStorage.setItem("inventory_items_v1", JSON.stringify(data));
        } catch {
          // ignore storage quota errors
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  async function updateItemStock(
    id: string,
    newQuantity: number | string,
    lowThreshold?: number | string | null
  ) {
    const now = new Date().toISOString();
    const payload = {
      quantity: Number(newQuantity),
      updated_at: now,
      ...(lowThreshold != null ? { low_threshold: Number(lowThreshold) } : {}),
    };

    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...payload } : it))
    );

    const { error } = await supabase
      .from("inventory_items")
      .update(payload)
      .eq("id", id);

    if (error) console.error("Failed to update stock:", error);
  }

  async function addInventoryItem({
    name,
    category,
    quantity,
    unit,
    lowThreshold,
  }: NewInventoryItemInput) {
    const { data, error } = await supabase
      .from("inventory_items")
      .insert({
        name: name.trim(),
        category,
        quantity: Number(quantity),
        unit,
        low_threshold: Number(lowThreshold),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error("Failed to add inventory item:", error);
      return;
    }
    setItems((prev) => [data, ...prev]);
  }

  return {
    items,
    isLoading,
    refetch: fetchInventory,
    updateItemStock,
    addInventoryItem,
  };
}
