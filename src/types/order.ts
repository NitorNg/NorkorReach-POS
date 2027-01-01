import type { SweetenerType } from "./menu";

export type PaymentMethod = "qr" | "cash";
export type QrBank = "aba" | "acleda";
export type CashCurrency = "KHR" | "USD";

export interface PaymentDetails {
  payment_method: PaymentMethod;
  qr_bank?: QrBank | null;
  cash_received: number | null;
  change_given: number | null;
}

export interface PaymentDraft {
  view: "select" | "qr" | "cash";
  currency: CashCurrency;
  rawInput: string;
  lastMethod: PaymentMethod | null;
  lastQrBank: QrBank | null;
}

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
  payment_method?: PaymentMethod | null;
  qr_bank?: QrBank | null;
  cash_received?: number | null;
  change_given?: number | null;
  order_items: OrderItem[];
}
