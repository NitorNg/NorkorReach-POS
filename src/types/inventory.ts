export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  low_threshold: number;
  updated_at: string;
}

export interface NewInventoryItemInput {
  name: string;
  category: string;
  quantity: number | string;
  unit: string;
  lowThreshold: number | string;
}

export type StockStatus = "out" | "low" | "in_stock";

export type StockMode = "add_stock" | "set_stock" | "new_item";
