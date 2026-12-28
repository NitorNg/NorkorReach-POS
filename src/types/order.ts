export interface OrderItem {
  name: string;
  price: number;
  quantity: number;
  sugar?: number | null;
}

export interface Order {
  order_id: string;
  created_at: string;
  total: number;
  order_number: number | null;
  is_completed: boolean;
  order_items: OrderItem[];
}
