import type { SweetenerType } from "./menu";

export type PaymentMethod = "qr" | "cash" | "mixed" | "staff" | "pending";
export type QrBank = "aba" | "acleda";
export type CashCurrency = "KHR" | "USD";
export type SplitTenderMethod = "cash" | "aba" | "acleda";

export interface OrderPaymentLine {
  method: SplitTenderMethod;
  amount: number;
}

export interface PaymentDetails {
  payment_method: PaymentMethod;
  qr_bank?: QrBank | null;
  cash_received: number | null;
  change_given: number | null;
  qr_amount?: number | null;
  payments?: OrderPaymentLine[];
}

export interface PaymentDraft {
  view: "actions" | "mixed";
  currency: CashCurrency;
  rawInput: string;
  splitLines: OrderPaymentLine[];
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
  qr_amount?: number | null;
  customer_note?: string | null;
  payments?: OrderPaymentLine[];
  order_items: OrderItem[];
}
