import type {
  AnalyticsCategoryMeta,
  AnalyticsDateRange,
  AnalyticsOrderRecord,
  AnalyticsPreset,
  AnalyticsProductMeta,
  AnalyticsWindow,
  CategoryMixRow,
  CustomizationSummary,
  DashboardKpis,
  DisplayCurrency,
  HourlyBucket,
  MenuPerformanceRow,
  OwnerAnalyticsSummary,
  PaymentBreakdown,
  SweetenerShare,
  SweetnessBucket,
  TrendPoint,
} from "../types";
import { parseOrderItemDisplay } from "./orderItemFormat";
import { USD_TO_KHR } from "./payment";

const PHNOM_PENH_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const STANDARD_SWEETNESS_LEVELS = [0, 25, 50, 75, 100, 125, 150] as const;

const SHORT_DATE_FMT = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Phnom_Penh",
  month: "short",
  day: "numeric",
});

const FULL_DATE_FMT = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Phnom_Penh",
  month: "short",
  day: "numeric",
  year: "numeric",
});

const WEEKDAY_FMT = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Phnom_Penh",
  weekday: "short",
});

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function toPhnomPenhDateKey(date: Date): string {
  const shifted = new Date(date.getTime() + PHNOM_PENH_OFFSET_MS);
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

export function toLocalCalendarDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKeyToLocalDate(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function shiftDateKey(key: string, deltaDays: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const utc = Date.UTC(y, m - 1, d) + deltaDays * DAY_MS;
  const shifted = new Date(utc);
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

export function diffDateKeysInclusive(startKey: string, endKey: string): number {
  const [sy, sm, sd] = startKey.split("-").map(Number);
  const [ey, em, ed] = endKey.split("-").map(Number);
  const diff = Math.round(
    (Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / DAY_MS
  );
  return Math.max(1, diff + 1);
}

export function dateKeyToPhnomPenhStartIso(key: string): string {
  return new Date(`${key}T00:00:00.000+07:00`).toISOString();
}

export function dateKeyToPhnomPenhEndIso(key: string): string {
  return new Date(`${key}T23:59:59.999+07:00`).toISOString();
}

export function getPhnomPenhHour(isoTimestamp: string): number {
  const ms = new Date(isoTimestamp).getTime();
  const shifted = new Date(ms + PHNOM_PENH_OFFSET_MS);
  return shifted.getUTCHours();
}

export function formatHourShort(hour: number): string {
  if (hour === 0) return "12a";
  if (hour < 12) return `${hour}a`;
  if (hour === 12) return "12p";
  return `${hour - 12}p`;
}

export function formatHourRangeLabel(hour: number): string {
  return `${pad2(hour)}:00–${pad2((hour + 1) % 24)}:00`;
}

function formatDateKeyRange(startKey: string, endKey: string): string {
  const startDate = new Date(`${startKey}T12:00:00.000+07:00`);
  const endDate = new Date(`${endKey}T12:00:00.000+07:00`);
  if (startKey === endKey) {
    return FULL_DATE_FMT.format(startDate);
  }
  const sameYear = startKey.slice(0, 4) === endKey.slice(0, 4);
  return sameYear
    ? `${SHORT_DATE_FMT.format(startDate)} – ${FULL_DATE_FMT.format(endDate)}`
    : `${FULL_DATE_FMT.format(startDate)} – ${FULL_DATE_FMT.format(endDate)}`;
}

export function resolvePresetDateRange(
  preset: Exclude<AnalyticsPreset, "custom">,
  now: Date = new Date()
): AnalyticsDateRange {
  const todayKey = toPhnomPenhDateKey(now);
  let startKey = todayKey;

  if (preset === "7d") {
    startKey = shiftDateKey(todayKey, -6);
  } else if (preset === "30d") {
    startKey = shiftDateKey(todayKey, -29);
  } else if (preset === "month") {
    startKey = `${todayKey.slice(0, 7)}-01`;
  }

  return {
    startDate: parseDateKeyToLocalDate(startKey),
    endDate: parseDateKeyToLocalDate(todayKey),
  };
}

export function resolveAnalyticsWindow(
  preset: AnalyticsPreset,
  customRange: AnalyticsDateRange,
  now: Date = new Date()
): AnalyticsWindow {
  const todayKey = toPhnomPenhDateKey(now);

  let startKey = todayKey;
  let endKey = todayKey;

  if (preset === "custom" && (customRange.startDate || customRange.endDate)) {
    const rawStart = customRange.startDate
      ? toLocalCalendarDateKey(new Date(customRange.startDate))
      : toLocalCalendarDateKey(new Date(customRange.endDate!));
    const rawEnd = customRange.endDate
      ? toLocalCalendarDateKey(new Date(customRange.endDate))
      : rawStart;
    if (rawStart <= rawEnd) {
      startKey = rawStart;
      endKey = rawEnd;
    } else {
      startKey = rawEnd;
      endKey = rawStart;
    }
  } else if (preset === "7d") {
    startKey = shiftDateKey(todayKey, -6);
  } else if (preset === "30d") {
    startKey = shiftDateKey(todayKey, -29);
  } else if (preset === "month") {
    startKey = `${todayKey.slice(0, 7)}-01`;
  }

  const dayCount = diffDateKeysInclusive(startKey, endKey);
  const prevEndKey = shiftDateKey(startKey, -1);
  const prevStartKey = shiftDateKey(startKey, -dayCount);

  return {
    startKey,
    endKey,
    prevStartKey,
    prevEndKey,
    startIso: dateKeyToPhnomPenhStartIso(startKey),
    endIso: dateKeyToPhnomPenhEndIso(endKey),
    prevStartIso: dateKeyToPhnomPenhStartIso(prevStartKey),
    prevEndIso: dateKeyToPhnomPenhEndIso(prevEndKey),
    dayCount,
    granularity: dayCount === 1 ? "hour" : "day",
    rangeLabel: formatDateKeyRange(startKey, endKey),
    prevRangeLabel: formatDateKeyRange(prevStartKey, prevEndKey),
  };
}

export function computeDeltaPct(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

export function formatAnalyticsMoney(
  khr: number,
  currency: DisplayCurrency
): string {
  if (currency === "USD") {
    const usd = khr / USD_TO_KHR;
    return `$${usd.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `${Math.round(khr).toLocaleString("en-US")}៛`;
}

export function formatSecondaryMoney(
  khr: number,
  currency: DisplayCurrency
): string {
  if (currency === "USD") {
    return `${Math.round(khr).toLocaleString("en-US")}៛`;
  }
  const usd = khr / USD_TO_KHR;
  const formatted =
    usd >= 100
      ? usd.toLocaleString("en-US", { maximumFractionDigits: 0 })
      : usd.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
  return `$${formatted} USD`;
}

export function formatCompactAxisMoney(
  khr: number,
  currency: DisplayCurrency
): string {
  if (currency === "USD") {
    const usd = khr / USD_TO_KHR;
    if (usd >= 1000) return `$${(usd / 1000).toFixed(1)}k`;
    return `$${Math.round(usd)}`;
  }
  if (khr >= 1_000_000) return `${(khr / 1_000_000).toFixed(1)}M`;
  if (khr >= 1_000) return `${Math.round(khr / 1_000)}k`;
  return String(Math.round(khr));
}

function sumOrderCups(orders: readonly AnalyticsOrderRecord[]): number {
  let cups = 0;
  for (const order of orders) {
    for (const item of order.order_items) {
      cups += Math.max(0, Number(item.quantity) || 0);
    }
  }
  return cups;
}

function isSettledPaidOrder(order: AnalyticsOrderRecord): boolean {
  return order.payment_method !== "pending" && order.payment_method !== "staff";
}

function getSettledOrderTotal(order: AnalyticsOrderRecord): number {
  return isSettledPaidOrder(order) ? Number(order.total) || 0 : 0;
}

function computeKpis(
  currentOrders: readonly AnalyticsOrderRecord[],
  prevOrders: readonly AnalyticsOrderRecord[],
  dayCount: number
): DashboardKpis {
  const paidCurrent = currentOrders.filter(isSettledPaidOrder);
  const paidPrev = prevOrders.filter(isSettledPaidOrder);

  const grossRevenue = paidCurrent.reduce(
    (sum, order) => sum + (Number(order.total) || 0),
    0
  );
  const prevGrossRevenue = paidPrev.reduce(
    (sum, order) => sum + (Number(order.total) || 0),
    0
  );

  const orderCount = currentOrders.length;
  const prevOrderCount = prevOrders.length;
  const activeOrdersCount = currentOrders.filter((o) => !o.is_completed).length;

  const cupsSold = sumOrderCups(currentOrders);
  const prevCupsSold = sumOrderCups(prevOrders);

  const avgPerOrder =
    paidCurrent.length > 0 ? grossRevenue / paidCurrent.length : 0;
  const prevAvgPerOrder =
    paidPrev.length > 0 ? prevGrossRevenue / paidPrev.length : 0;

  return {
    grossRevenue,
    prevGrossRevenue,
    revenueDeltaPct: computeDeltaPct(grossRevenue, prevGrossRevenue),
    orderCount,
    prevOrderCount,
    orderDeltaPct: computeDeltaPct(orderCount, prevOrderCount),
    activeOrdersCount,
    ordersPerDayAvg: dayCount > 0 ? orderCount / dayCount : 0,
    cupsSold,
    prevCupsSold,
    cupsDeltaPct: computeDeltaPct(cupsSold, prevCupsSold),
    cupsPerOrder: orderCount > 0 ? cupsSold / orderCount : 0,
    avgPerOrder,
    prevAvgPerOrder,
    avgPerOrderDeltaPct: computeDeltaPct(avgPerOrder, prevAvgPerOrder),
  };
}

function computeTrend(
  currentOrders: readonly AnalyticsOrderRecord[],
  prevOrders: readonly AnalyticsOrderRecord[],
  window: AnalyticsWindow
): TrendPoint[] {
  if (window.granularity === "hour") {
    const currByHour = new Map<number, { revenue: number; orders: number }>();
    const prevByHour = new Map<number, { revenue: number; orders: number }>();

    let minHour = 7;
    let maxHour = 18;

    for (const order of currentOrders) {
      const hour = getPhnomPenhHour(order.created_at);
      minHour = Math.min(minHour, hour);
      maxHour = Math.max(maxHour, hour);
      const entry = currByHour.get(hour) ?? { revenue: 0, orders: 0 };
      entry.revenue += getSettledOrderTotal(order);
      entry.orders += 1;
      currByHour.set(hour, entry);
    }

    for (const order of prevOrders) {
      const hour = getPhnomPenhHour(order.created_at);
      minHour = Math.min(minHour, hour);
      maxHour = Math.max(maxHour, hour);
      const entry = prevByHour.get(hour) ?? { revenue: 0, orders: 0 };
      entry.revenue += getSettledOrderTotal(order);
      entry.orders += 1;
      prevByHour.set(hour, entry);
    }

    const points: TrendPoint[] = [];
    for (let h = minHour; h <= maxHour; h++) {
      const c = currByHour.get(h) ?? { revenue: 0, orders: 0 };
      const p = prevByHour.get(h) ?? { revenue: 0, orders: 0 };
      const label = formatHourShort(h);
      const rangeStr = formatHourRangeLabel(h);
      points.push({
        key: String(h),
        label,
        fullLabel: `${window.rangeLabel} · ${rangeStr}`,
        revenue: c.revenue,
        orders: c.orders,
        prevRevenue: p.revenue,
        prevOrders: p.orders,
        prevFullLabel: `${window.prevRangeLabel} · ${rangeStr}`,
      });
    }
    return points;
  }

  const currByDay = new Map<string, { revenue: number; orders: number }>();
  const prevByDay = new Map<string, { revenue: number; orders: number }>();

  for (const order of currentOrders) {
    const key = toPhnomPenhDateKey(new Date(order.created_at));
    const entry = currByDay.get(key) ?? { revenue: 0, orders: 0 };
    entry.revenue += getSettledOrderTotal(order);
    entry.orders += 1;
    currByDay.set(key, entry);
  }

  for (const order of prevOrders) {
    const key = toPhnomPenhDateKey(new Date(order.created_at));
    const entry = prevByDay.get(key) ?? { revenue: 0, orders: 0 };
    entry.revenue += getSettledOrderTotal(order);
    entry.orders += 1;
    prevByDay.set(key, entry);
  }

  const points: TrendPoint[] = [];
  for (let i = 0; i < window.dayCount; i++) {
    const key = shiftDateKey(window.startKey, i);
    const prevKey = shiftDateKey(window.prevStartKey, i);
    const dateObj = new Date(`${key}T12:00:00.000+07:00`);
    const prevDateObj = new Date(`${prevKey}T12:00:00.000+07:00`);
    const c = currByDay.get(key) ?? { revenue: 0, orders: 0 };
    const p = prevByDay.get(prevKey) ?? { revenue: 0, orders: 0 };

    points.push({
      key,
      label:
        window.dayCount <= 10
          ? SHORT_DATE_FMT.format(dateObj)
          : SHORT_DATE_FMT.format(dateObj),
      fullLabel: `${SHORT_DATE_FMT.format(dateObj)} (${WEEKDAY_FMT.format(dateObj)})`,
      revenue: c.revenue,
      orders: c.orders,
      prevRevenue: p.revenue,
      prevOrders: p.orders,
      prevFullLabel: `${SHORT_DATE_FMT.format(prevDateObj)} (${WEEKDAY_FMT.format(prevDateObj)})`,
    });
  }
  return points;
}

function computePayments(
  currentOrders: readonly AnalyticsOrderRecord[]
): PaymentBreakdown {
  let abaRevenue = 0;
  let abaCount = 0;
  let acledaRevenue = 0;
  let acledaCount = 0;
  let qrOtherRevenue = 0;
  let qrOtherCount = 0;
  let cashNetRevenue = 0;
  let cashCount = 0;
  let cashTendered = 0;
  let changeReturned = 0;
  let pendingRevenue = 0;
  let pendingCount = 0;
  let staffCount = 0;
  let unrecordedRevenue = 0;
  let unrecordedCount = 0;

  for (const order of currentOrders) {
    const total = Number(order.total) || 0;
    if (order.payment_method === "pending") {
      pendingRevenue += total;
      pendingCount += 1;
    } else if (order.payment_method === "staff") {
      staffCount += 1;
    } else if (order.payment_method === "qr") {
      if (order.qr_bank === "aba") {
        abaRevenue += total;
        abaCount += 1;
      } else if (order.qr_bank === "acleda") {
        acledaRevenue += total;
        acledaCount += 1;
      } else {
        qrOtherRevenue += total;
        qrOtherCount += 1;
      }
    } else if (order.payment_method === "mixed") {
      const splitLines = order.order_payments ?? [];
      if (splitLines.length > 0) {
        let sawCash = false;
        let sawAba = false;
        let sawAcleda = false;
        for (const line of splitLines) {
          const amt = Math.max(0, Number(line.amount) || 0);
          if (amt <= 0) continue;
          if (line.method === "cash") {
            cashNetRevenue += amt;
            cashTendered += amt;
            sawCash = true;
          } else if (line.method === "aba") {
            abaRevenue += amt;
            sawAba = true;
          } else if (line.method === "acleda") {
            acledaRevenue += amt;
            sawAcleda = true;
          }
        }
        if (sawCash) cashCount += 1;
        if (sawAba) abaCount += 1;
        if (sawAcleda) acledaCount += 1;
      } else {
        const cashPart =
          order.cash_received != null
            ? Math.min(total, Math.max(0, Number(order.cash_received)))
            : 0;
        const qrPart =
          order.qr_amount != null
            ? Math.max(0, Number(order.qr_amount))
            : Math.max(0, total - cashPart);

        if (cashPart > 0) {
          cashNetRevenue += cashPart;
          cashTendered += cashPart;
          cashCount += 1;
        }
        if (qrPart > 0) {
          if (order.qr_bank === "aba") {
            abaRevenue += qrPart;
            abaCount += 1;
          } else if (order.qr_bank === "acleda") {
            acledaRevenue += qrPart;
            acledaCount += 1;
          } else {
            qrOtherRevenue += qrPart;
            qrOtherCount += 1;
          }
        }
      }
    } else if (order.payment_method === "cash") {
      cashNetRevenue += total;
      cashCount += 1;
      if (order.cash_received != null) {
        const received = Number(order.cash_received);
        const change =
          order.change_given != null
            ? Number(order.change_given)
            : Math.max(0, received - total);
        cashTendered += received;
        changeReturned += change;
      } else {
        cashTendered += total;
      }
    } else {
      unrecordedRevenue += total;
      unrecordedCount += 1;
    }
  }

  const totalRevenue =
    abaRevenue +
    acledaRevenue +
    qrOtherRevenue +
    cashNetRevenue +
    unrecordedRevenue;
  const qrTotal = abaRevenue + acledaRevenue + qrOtherRevenue;
  const digitalSharePct =
    totalRevenue > 0 ? (qrTotal / totalRevenue) * 100 : 0;

  return {
    abaRevenue,
    abaCount,
    acledaRevenue,
    acledaCount,
    qrOtherRevenue,
    qrOtherCount,
    cashNetRevenue,
    cashCount,
    cashTendered,
    changeReturned,
    pendingRevenue,
    pendingCount,
    staffCount,
    unrecordedRevenue,
    unrecordedCount,
    digitalSharePct,
    totalRevenue,
  };
}

function computeMenuAndCategories(
  currentOrders: readonly AnalyticsOrderRecord[],
  prevOrders: readonly AnalyticsOrderRecord[],
  products: readonly AnalyticsProductMeta[],
  categories: readonly AnalyticsCategoryMeta[]
): {
  menuPerformance: MenuPerformanceRow[];
  categoryMix: CategoryMixRow[];
} {
  const categoryNameById = new Map<string, string>();
  for (const cat of categories) {
    categoryNameById.set(cat.id, cat.name);
  }

  const categoryByProductId = new Map<string, string>();
  const categoryByProductName = new Map<string, string>();
  for (const prod of products) {
    const catName = categoryNameById.get(prod.category_id) ?? "Uncategorized";
    categoryByProductId.set(prod.id, catName);
    categoryByProductName.set(prod.name.trim().toLowerCase(), catName);
  }

  function resolveCategory(productId: string | null, displayName: string): string {
    if (productId && categoryByProductId.has(productId)) {
      return categoryByProductId.get(productId)!;
    }
    const byName = categoryByProductName.get(displayName.trim().toLowerCase());
    return byName ?? "Uncategorized";
  }

  const prevStats = new Map<string, { cups: number; revenue: number }>();
  for (const order of prevOrders) {
    for (const item of order.order_items) {
      const { displayName } = parseOrderItemDisplay(item);
      const key = displayName.toLowerCase();
      const qty = Math.max(0, Number(item.quantity) || 0);
      const lineRev = (Number(item.price) || 0) * qty;
      const prev = prevStats.get(key) ?? { cups: 0, revenue: 0 };
      prev.cups += qty;
      prev.revenue += lineRev;
      prevStats.set(key, prev);
    }
  }

  const itemMap = new Map<
    string,
    { name: string; category: string; cups: number; revenue: number }
  >();
  const catMap = new Map<string, { revenue: number; cups: number }>();
  let totalItemRevenue = 0;

  for (const order of currentOrders) {
    for (const item of order.order_items) {
      const { displayName } = parseOrderItemDisplay(item);
      const cleanName = displayName || "Unnamed Item";
      const key = cleanName.toLowerCase();
      const qty = Math.max(0, Number(item.quantity) || 0);
      const lineRev = (Number(item.price) || 0) * qty;
      const category = resolveCategory(item.product_id, cleanName);

      totalItemRevenue += lineRev;

      const existing = itemMap.get(key);
      if (existing) {
        existing.cups += qty;
        existing.revenue += lineRev;
        if (existing.category === "Uncategorized" && category !== "Uncategorized") {
          existing.category = category;
        }
      } else {
        itemMap.set(key, {
          name: cleanName,
          category,
          cups: qty,
          revenue: lineRev,
        });
      }

      const catEntry = catMap.get(category) ?? { revenue: 0, cups: 0 };
      catEntry.revenue += lineRev;
      catEntry.cups += qty;
      catMap.set(category, catEntry);
    }
  }

  const menuPerformance: MenuPerformanceRow[] = Array.from(itemMap.entries())
    .map(([key, row]) => {
      const prev = prevStats.get(key) ?? { cups: 0, revenue: 0 };
      return {
        key,
        name: row.name,
        category: row.category,
        cups: row.cups,
        prevCups: prev.cups,
        revenue: row.revenue,
        prevRevenue: prev.revenue,
        sharePct:
          totalItemRevenue > 0 ? (row.revenue / totalItemRevenue) * 100 : 0,
        deltaPct: computeDeltaPct(row.cups, prev.cups),
      };
    })
    .sort((a, b) => b.revenue - a.revenue || b.cups - a.cups);

  const categoryMix: CategoryMixRow[] = Array.from(catMap.entries())
    .map(([name, val]) => ({
      name,
      revenue: val.revenue,
      cups: val.cups,
      sharePct:
        totalItemRevenue > 0 ? (val.revenue / totalItemRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  return { menuPerformance, categoryMix };
}

function computeHourlyRhythm(
  currentOrders: readonly AnalyticsOrderRecord[]
): { hourlyRhythm: HourlyBucket[]; peakHourWindow: string | null } {
  const byHour = new Map<number, { orders: number; revenue: number }>();
  let minHour = 7;
  let maxHour = 17;

  for (const order of currentOrders) {
    const h = getPhnomPenhHour(order.created_at);
    minHour = Math.min(minHour, h);
    maxHour = Math.max(maxHour, h);
    const entry = byHour.get(h) ?? { orders: 0, revenue: 0 };
    entry.orders += 1;
    entry.revenue += Number(order.total) || 0;
    byHour.set(h, entry);
  }

  let peakOrders = 0;
  let peakHour: number | null = null;
  for (let h = minHour; h <= maxHour; h++) {
    const count = byHour.get(h)?.orders ?? 0;
    if (count > peakOrders) {
      peakOrders = count;
      peakHour = h;
    }
  }

  const hourlyRhythm: HourlyBucket[] = [];
  for (let h = minHour; h <= maxHour; h++) {
    const entry = byHour.get(h) ?? { orders: 0, revenue: 0 };
    hourlyRhythm.push({
      hour: h,
      label: formatHourShort(h),
      orders: entry.orders,
      revenue: entry.revenue,
      isPeak: peakOrders > 0 && entry.orders >= peakOrders * 0.85,
    });
  }

  return {
    hourlyRhythm,
    peakHourWindow: peakHour !== null ? formatHourRangeLabel(peakHour) : null,
  };
}

function computeCustomizations(
  currentOrders: readonly AnalyticsOrderRecord[]
): CustomizationSummary {
  const sweetnessCounts = new Map<number, number>();
  for (const level of STANDARD_SWEETNESS_LEVELS) {
    sweetnessCounts.set(level, 0);
  }

  const sweetenerCounts: Record<"Cream" | "Caramel" | "Vanilla", number> = {
    Cream: 0,
    Caramel: 0,
    Vanilla: 0,
  };

  let totalCustomizedCups = 0;
  let totalAllCups = 0;

  for (const order of currentOrders) {
    for (const item of order.order_items) {
      const qty = Math.max(0, Number(item.quantity) || 0);
      totalAllCups += qty;

      const parsed = parseOrderItemDisplay(item);
      if (parsed.sweetener !== "Regular") {
        sweetenerCounts[parsed.sweetener] += qty;
      }

      if (item.sugar != null && Number.isFinite(Number(item.sugar))) {
        const rounded = Math.round(Number(item.sugar) / 25) * 25;
        const clamped = Math.min(150, Math.max(0, rounded));
        sweetnessCounts.set(clamped, (sweetnessCounts.get(clamped) ?? 0) + qty);
        totalCustomizedCups += qty;
      }
    }
  }

  let peakLevel: number | null = null;
  let peakCups = 0;
  for (const level of STANDARD_SWEETNESS_LEVELS) {
    const count = sweetnessCounts.get(level) ?? 0;
    if (count > peakCups) {
      peakCups = count;
      peakLevel = level;
    }
  }

  const sweetnessBuckets: SweetnessBucket[] = STANDARD_SWEETNESS_LEVELS.map(
    (level) => {
      const cups = sweetnessCounts.get(level) ?? 0;
      return {
        level,
        label: `${level}%`,
        cups,
        sharePct:
          totalCustomizedCups > 0 ? (cups / totalCustomizedCups) * 100 : 0,
        isPeak: peakCups > 0 && level === peakLevel,
      };
    }
  );

  const sweetenerShares: SweetenerShare[] = (
    ["Cream", "Caramel", "Vanilla"] as const
  ).map((sweetener) => ({
    sweetener,
    cups: sweetenerCounts[sweetener],
    sharePct:
      totalAllCups > 0 ? (sweetenerCounts[sweetener] / totalAllCups) * 100 : 0,
  }));

  return {
    totalCustomizedCups,
    topSweetnessLabel: peakLevel !== null ? `${peakLevel}%` : null,
    topSweetnessSharePct:
      totalCustomizedCups > 0 ? (peakCups / totalCustomizedCups) * 100 : 0,
    sweetnessBuckets,
    sweetenerShares,
  };
}

export function computeOwnerAnalytics(params: {
  window: AnalyticsWindow;
  allOrders: readonly AnalyticsOrderRecord[];
  products: readonly AnalyticsProductMeta[];
  categories: readonly AnalyticsCategoryMeta[];
}): OwnerAnalyticsSummary {
  const { window, allOrders, products, categories } = params;
  const startMs = new Date(window.startIso).getTime();
  const endMs = new Date(window.endIso).getTime();
  const prevStartMs = new Date(window.prevStartIso).getTime();
  const prevEndMs = new Date(window.prevEndIso).getTime();

  const currentOrders: AnalyticsOrderRecord[] = [];
  const prevOrders: AnalyticsOrderRecord[] = [];

  for (const order of allOrders) {
    const t = new Date(order.created_at).getTime();
    if (t >= startMs && t <= endMs) {
      currentOrders.push(order);
    } else if (t >= prevStartMs && t <= prevEndMs) {
      prevOrders.push(order);
    }
  }

  const kpis = computeKpis(currentOrders, prevOrders, window.dayCount);
  const trend = computeTrend(currentOrders, prevOrders, window);
  const payments = computePayments(currentOrders);
  const { menuPerformance, categoryMix } = computeMenuAndCategories(
    currentOrders,
    prevOrders,
    products,
    categories
  );
  const { hourlyRhythm, peakHourWindow } = computeHourlyRhythm(currentOrders);
  const customizations = computeCustomizations(currentOrders);

  return {
    window,
    kpis,
    trend,
    payments,
    menuPerformance,
    categoryMix,
    hourlyRhythm,
    peakHourWindow,
    customizations,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildAnalyticsCsv(summary: OwnerAnalyticsSummary): string {
  const lines: string[] = [];
  const pushRow = (cells: Array<string | number>) => {
    lines.push(cells.map(escapeCsvCell).join(","));
  };

  pushRow(["NokorReach Coffee POS — Owner Analytics"]);
  pushRow(["Period", summary.window.rangeLabel]);
  pushRow(["Timezone", "Asia/Phnom_Penh"]);
  pushRow([]);

  pushRow(["SUMMARY", "Value (KHR)", "Value (USD @ 4000)"]);
  pushRow([
    "Gross Revenue",
    Math.round(summary.kpis.grossRevenue),
    (summary.kpis.grossRevenue / USD_TO_KHR).toFixed(2),
  ]);
  pushRow(["Orders", summary.kpis.orderCount, ""]);
  pushRow(["Cups Sold", summary.kpis.cupsSold, ""]);
  pushRow([
    "Avg. per Order",
    Math.round(summary.kpis.avgPerOrder),
    (summary.kpis.avgPerOrder / USD_TO_KHR).toFixed(2),
  ]);
  pushRow([]);

  pushRow(["PAYMENTS & CASH DRAWER", "Amount (KHR)", "Orders"]);
  pushRow(["ABA QR", Math.round(summary.payments.abaRevenue), summary.payments.abaCount]);
  pushRow(["ACLEDA QR", Math.round(summary.payments.acledaRevenue), summary.payments.acledaCount]);
  if (summary.payments.qrOtherCount > 0) {
    pushRow(["Other QR", Math.round(summary.payments.qrOtherRevenue), summary.payments.qrOtherCount]);
  }
  pushRow(["Cash (Net)", Math.round(summary.payments.cashNetRevenue), summary.payments.cashCount]);
  pushRow(["Cash Tendered", Math.round(summary.payments.cashTendered), ""]);
  pushRow(["Change Returned", Math.round(summary.payments.changeReturned), ""]);
  if (summary.payments.unrecordedCount > 0) {
    pushRow(["Unrecorded Payment", Math.round(summary.payments.unrecordedRevenue), summary.payments.unrecordedCount]);
  }
  pushRow([]);

  pushRow(["TRAJECTORY", "Revenue (KHR)", "Orders"]);
  for (const pt of summary.trend) {
    pushRow([pt.fullLabel, Math.round(pt.revenue), pt.orders]);
  }
  pushRow([]);

  pushRow(["MENU PERFORMANCE", "Category", "Cups Sold", "Revenue (KHR)", "Share (%)"]);
  for (const item of summary.menuPerformance) {
    pushRow([
      item.name,
      item.category,
      item.cups,
      Math.round(item.revenue),
      item.sharePct.toFixed(1),
    ]);
  }

  return lines.join("\n");
}
