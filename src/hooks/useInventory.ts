import React from "react";
import supabase from "../supabaseClient";
import type { InventoryItem, NewInventoryItemInput } from "../types";

export default function useInventory() {
  const [items, setItems] = React.useState<InventoryItem[]>(() => {
    try {
      const saved = localStorage.getItem("inventory_items_v1");
      return saved ? (JSON.parse(saved) as InventoryItem[]) : [];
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
    void fetchInventory();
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
