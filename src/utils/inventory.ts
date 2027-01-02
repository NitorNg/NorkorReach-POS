import type { InventoryItem, StockStatus } from "../types";

export const INVENTORY_CATEGORIES = [
  "Coffee",
  "Dairy",
  "Syrups & Sugar",
  "Matcha & Tea",
  "Packaging",
] as const;

export const INVENTORY_UNITS = [
  "kg",
  "g",
  "L",
  "mL",
  "pcs",
  "bags",
  "boxes",
] as const;

export function cleanStockNumber(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export function getStockStatus(
  item: Pick<InventoryItem, "quantity" | "low_threshold">
): StockStatus {
  const qty = Number(item.quantity ?? 0);
  const threshold = Number(item.low_threshold ?? 0);
  if (qty <= 0) return "out";
  if (qty <= threshold) return "low";
  return "in_stock";
}

export function formatShortDate(
  timestamp?: string | null,
  now: Date = new Date()
): string {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  const fmtDay = (d: Date) =>
    d.toLocaleDateString("en-CA", { timeZone: "Asia/Phnom_Penh" });

  if (fmtDay(date) === fmtDay(now)) return "Today";
  return date.toLocaleDateString("en-US", {
    timeZone: "Asia/Phnom_Penh",
    month: "short",
    day: "numeric",
  });
}

export function formatLastUpdatedHeader(
  timestamp?: string | null,
  now: Date = new Date()
): string {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  const dayLabel = formatShortDate(timestamp, now);
  const timeLabel = date.toLocaleTimeString("en-US", {
    timeZone: "Asia/Phnom_Penh",
    hour: "numeric",
    minute: "2-digit",
  });
  return `${dayLabel}, ${timeLabel}`;
}
