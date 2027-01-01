import type { SweetenerType } from "./menu";

export interface OrderItem {
  name: string;
  price: number;
  quantity: number;
  sugar?: number | null;
  extraShots?: number;
  sweetener?: SweetenerType;
}

export interface Order {
  order_id: string;
  created_at: string;
  total: number;
  order_number: number | null;
  is_completed: boolean;
  completed_at?: string | null;
  order_items: OrderItem[];
}
