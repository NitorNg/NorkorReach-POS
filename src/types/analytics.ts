import type { SweetenerType } from "./menu";
import type { OrderPaymentLine, PaymentMethod, QrBank } from "./order";

export type AnalyticsPreset = "today" | "7d" | "30d" | "month" | "custom";

export type DisplayCurrency = "KHR" | "USD";

export type ChartMetric = "revenue" | "orders";

export type MenuRankView = "top" | "slow";

export type MenuSortKey = "revenue" | "cups";

export interface AnalyticsDateRange {
  startDate: Date | null;
  endDate: Date | null;
}

export interface AnalyticsWindow {
  startKey: string;
  endKey: string;
  prevStartKey: string;
  prevEndKey: string;
  startIso: string;
  endIso: string;
  prevStartIso: string;
  prevEndIso: string;
  dayCount: number;
  granularity: "hour" | "day";
  rangeLabel: string;
  prevRangeLabel: string;
}

export interface AnalyticsOrderItemRecord {
  product_id: string | null;
  name: string;
  price: number;
  quantity: number;
  sugar: number | null;
}

export interface AnalyticsOrderRecord {
  order_id: string;
  created_at: string;
  total: number;
  is_completed: boolean;
  payment_method: PaymentMethod | null;
  qr_bank: QrBank | null;
  cash_received: number | null;
  change_given: number | null;
  qr_amount: number | null;
  order_payments?: OrderPaymentLine[];
  order_items: AnalyticsOrderItemRecord[];
}

export interface AnalyticsProductMeta {
  id: string;
  name: string;
  category_id: string;
  active: boolean;
}

export interface AnalyticsCategoryMeta {
  id: string;
  name: string;
  order: number | null;
}

export interface DashboardKpis {
  grossRevenue: number;
  prevGrossRevenue: number;
  revenueDeltaPct: number | null;
  orderCount: number;
  prevOrderCount: number;
  orderDeltaPct: number | null;
  activeOrdersCount: number;
  ordersPerDayAvg: number;
  cupsSold: number;
  prevCupsSold: number;
  cupsDeltaPct: number | null;
  cupsPerOrder: number;
  avgPerOrder: number;
  prevAvgPerOrder: number;
  avgPerOrderDeltaPct: number | null;
}

export interface TrendPoint {
  key: string;
  label: string;
  fullLabel: string;
  revenue: number;
  orders: number;
  prevRevenue: number;
  prevOrders: number;
  prevFullLabel: string;
}

export interface PaymentBreakdown {
  abaRevenue: number;
  abaCount: number;
  acledaRevenue: number;
  acledaCount: number;
  qrOtherRevenue: number;
  qrOtherCount: number;
  cashNetRevenue: number;
  cashCount: number;
  cashTendered: number;
  changeReturned: number;
  pendingRevenue: number;
  pendingCount: number;
  staffCount: number;
  unrecordedRevenue: number;
  unrecordedCount: number;
  digitalSharePct: number;
  totalRevenue: number;
}

export interface MenuPerformanceRow {
  key: string;
  name: string;
  category: string;
  cups: number;
  prevCups: number;
  revenue: number;
  prevRevenue: number;
  sharePct: number;
  deltaPct: number | null;
}

export interface CategoryMixRow {
  name: string;
  revenue: number;
  cups: number;
  sharePct: number;
}

export interface HourlyBucket {
  hour: number;
  label: string;
  orders: number;
  revenue: number;
  isPeak: boolean;
}

export interface SweetnessBucket {
  level: number;
  label: string;
  cups: number;
  sharePct: number;
  isPeak: boolean;
}

export interface SweetenerShare {
  sweetener: Exclude<SweetenerType, "Regular">;
  cups: number;
  sharePct: number;
}

export interface CustomizationSummary {
  totalCustomizedCups: number;
  topSweetnessLabel: string | null;
  topSweetnessSharePct: number;
  sweetnessBuckets: SweetnessBucket[];
  sweetenerShares: SweetenerShare[];
}

export interface OwnerAnalyticsSummary {
  window: AnalyticsWindow;
  kpis: DashboardKpis;
  trend: TrendPoint[];
  payments: PaymentBreakdown;
  menuPerformance: MenuPerformanceRow[];
  categoryMix: CategoryMixRow[];
  hourlyRhythm: HourlyBucket[];
  peakHourWindow: string | null;
  customizations: CustomizationSummary;
}
