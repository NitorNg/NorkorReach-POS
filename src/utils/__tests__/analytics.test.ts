import { describe, expect, it } from "vitest";
import type {
  AnalyticsCategoryMeta,
  AnalyticsOrderRecord,
  AnalyticsProductMeta,
} from "../../types";
import {
  buildAnalyticsCsv,
  computeOwnerAnalytics,
  formatAnalyticsMoney,
  getPhnomPenhHour,
  resolveAnalyticsWindow,
  toPhnomPenhDateKey,
} from "../analytics";

const CATEGORIES: AnalyticsCategoryMeta[] = [
  { id: "cat-coffee", name: "Coffee", order: 1 },
  { id: "cat-matcha", name: "Matcha", order: 2 },
];

const PRODUCTS: AnalyticsProductMeta[] = [
  { id: "prod-latte", name: "Iced Latte", category_id: "cat-coffee", active: true },
  { id: "prod-matcha", name: "Iced Matcha", category_id: "cat-matcha", active: true },
];

describe("analytics timezone & window resolution", () => {
  it("buckets late-UTC timestamps onto the next Phnom Penh calendar day (+07:00)", () => {
    const lateUtc = new Date("2027-01-01T17:30:00.000Z"); // 2027-01-02 00:30 ICT
    expect(toPhnomPenhDateKey(lateUtc)).toBe("2027-01-02");
    expect(getPhnomPenhHour(lateUtc.toISOString())).toBe(0);
  });

  it("computes equal-length previous comparison windows for presets and custom ranges", () => {
    const now = new Date("2027-01-10T04:00:00.000Z"); // 2027-01-10 11:00 ICT
    const win7d = resolveAnalyticsWindow("7d", { startDate: null, endDate: null }, now);
    expect(win7d.startKey).toBe("2027-01-04");
    expect(win7d.endKey).toBe("2027-01-10");
    expect(win7d.prevStartKey).toBe("2026-12-28");
    expect(win7d.prevEndKey).toBe("2027-01-03");
    expect(win7d.dayCount).toBe(7);
    expect(win7d.granularity).toBe("day");

    const winToday = resolveAnalyticsWindow("today", { startDate: null, endDate: null }, now);
    expect(winToday.dayCount).toBe(1);
    expect(winToday.granularity).toBe("hour");
    expect(winToday.prevStartKey).toBe("2027-01-09");
    expect(winToday.prevEndKey).toBe("2027-01-09");

    const winCustom = resolveAnalyticsWindow(
      "custom",
      { startDate: new Date(2027, 0, 5), endDate: new Date(2027, 0, 2) },
      now
    );
    expect(winCustom.startKey).toBe("2027-01-02");
    expect(winCustom.endKey).toBe("2027-01-05");
    expect(winCustom.dayCount).toBe(4);
    expect(winCustom.prevStartKey).toBe("2026-12-29");
    expect(winCustom.prevEndKey).toBe("2027-01-01");
  });
});

describe("computeOwnerAnalytics invariants", () => {
  const now = new Date("2027-01-02T05:00:00.000Z"); // 2027-01-02 12:00 ICT
  const window = resolveAnalyticsWindow("today", { startDate: null, endDate: null }, now);

  const orders: AnalyticsOrderRecord[] = [
    {
      order_id: "o-1",
      created_at: "2027-01-02T01:15:00.000Z", // 08:15 ICT
      total: 24000,
      is_completed: true,
      payment_method: "qr",
      qr_bank: "aba",
      cash_received: null,
      change_given: null,
      qr_amount: null,
      order_items: [
        {
          product_id: "prod-latte",
          name: "Iced Latte (+1 Shot, Caramel)",
          price: 12000,
          quantity: 2,
          sugar: 50,
        },
      ],
    },
    {
      order_id: "o-2",
      created_at: "2027-01-02T01:45:00.000Z", // 08:45 ICT
      total: 12000,
      is_completed: false,
      payment_method: "cash",
      qr_bank: null,
      cash_received: 20000,
      change_given: 8000,
      qr_amount: null,
      order_items: [
        {
          product_id: "prod-matcha",
          name: "Iced Matcha",
          price: 12000,
          quantity: 1,
          sugar: 75,
        },
      ],
    },
    {
      order_id: "o-prev",
      created_at: "2027-01-01T02:00:00.000Z", // Previous day 09:00 ICT
      total: 20000,
      is_completed: true,
      payment_method: "qr",
      qr_bank: "acleda",
      cash_received: null,
      change_given: null,
      qr_amount: null,
      order_items: [
        {
          product_id: "prod-latte",
          name: "Iced Latte",
          price: 10000,
          quantity: 2,
          sugar: 50,
        },
      ],
    },
  ];

  it("conserves revenue across KPIs, payment buckets, and categories", () => {
    const summary = computeOwnerAnalytics({
      window,
      allOrders: orders,
      products: PRODUCTS,
      categories: CATEGORIES,
    });

    expect(summary.kpis.grossRevenue).toBe(36000);
    expect(summary.kpis.orderCount).toBe(2);
    expect(summary.kpis.activeOrdersCount).toBe(1);
    expect(summary.kpis.cupsSold).toBe(3);
    expect(summary.kpis.avgPerOrder).toBe(18000);
    expect(summary.kpis.revenueDeltaPct).toBeCloseTo(80, 5);

    const paymentSum =
      summary.payments.abaRevenue +
      summary.payments.acledaRevenue +
      summary.payments.qrOtherRevenue +
      summary.payments.cashNetRevenue +
      summary.payments.unrecordedRevenue;
    expect(paymentSum).toBe(summary.kpis.grossRevenue);

    // Cash drawer conservation invariant
    expect(summary.payments.cashTendered - summary.payments.changeReturned).toBe(
      summary.payments.cashNetRevenue
    );

    const categorySum = summary.categoryMix.reduce((s, c) => s + c.revenue, 0);
    expect(categorySum).toBe(summary.kpis.grossRevenue);
  });

  it("normalizes drink modifiers into base menu item while tracking sweetness & sweeteners", () => {
    const summary = computeOwnerAnalytics({
      window,
      allOrders: orders,
      products: PRODUCTS,
      categories: CATEGORIES,
    });

    const latte = summary.menuPerformance.find((m) => m.name === "Iced Latte");
    expect(latte).toBeDefined();
    expect(latte?.cups).toBe(2);
    expect(latte?.revenue).toBe(24000);
    expect(latte?.prevCups).toBe(2);
    expect(latte?.deltaPct).toBe(0);

    const caramel = summary.customizations.sweetenerShares.find(
      (s) => s.sweetener === "Caramel"
    );
    expect(caramel?.cups).toBe(2);
    expect(summary.customizations.topSweetnessLabel).toBe("50%");
    expect(summary.peakHourWindow).toBe("08:00–09:00");
  });

  it("handles empty periods safely without NaN or Infinity", () => {
    const empty = computeOwnerAnalytics({
      window,
      allOrders: [],
      products: PRODUCTS,
      categories: CATEGORIES,
    });

    expect(empty.kpis.grossRevenue).toBe(0);
    expect(empty.kpis.avgPerOrder).toBe(0);
    expect(empty.kpis.revenueDeltaPct).toBeNull();
    expect(empty.payments.digitalSharePct).toBe(0);
    expect(empty.peakHourWindow).toBeNull();
  });

  it("formats KHR and USD cleanly and escapes CSV cells", () => {
    expect(formatAnalyticsMoney(10000, "KHR")).toBe("10,000៛");
    expect(formatAnalyticsMoney(10000, "USD")).toBe("$2.50");

    const summary = computeOwnerAnalytics({
      window,
      allOrders: [
        {
          ...orders[0],
          order_items: [
            {
              product_id: null,
              name: 'Latte, "Special"',
              price: 12000,
              quantity: 2,
              sugar: 50,
            },
          ],
        },
      ],
      products: PRODUCTS,
      categories: CATEGORIES,
    });

    const csv = buildAnalyticsCsv(summary);
    expect(csv).toContain('"Latte, ""Special"""');
    expect(csv).toContain("Gross Revenue,24000,6.00");
  });

  it("reconciles mixed Cash + QR payments and excludes pending/staff from settled revenue", () => {
    const mixedAndSpecial: AnalyticsOrderRecord[] = [
      {
        order_id: "o-mixed",
        created_at: "2027-01-02T02:00:00.000Z",
        total: 30000,
        is_completed: true,
        payment_method: "mixed",
        qr_bank: "aba",
        cash_received: 10000,
        change_given: 0,
        qr_amount: 20000,
        order_items: [
          {
            product_id: "prod-latte",
            name: "Iced Latte",
            price: 10000,
            quantity: 3,
            sugar: 50,
          },
        ],
      },
      {
        order_id: "o-pending",
        created_at: "2027-01-02T02:30:00.000Z",
        total: 12000,
        is_completed: false,
        payment_method: "pending",
        qr_bank: null,
        cash_received: null,
        change_given: null,
        qr_amount: null,
        order_items: [
          {
            product_id: "prod-matcha",
            name: "Iced Matcha",
            price: 12000,
            quantity: 1,
            sugar: 50,
          },
        ],
      },
      {
        order_id: "o-staff",
        created_at: "2027-01-02T03:00:00.000Z",
        total: 0,
        is_completed: true,
        payment_method: "staff",
        qr_bank: null,
        cash_received: null,
        change_given: null,
        qr_amount: null,
        order_items: [
          {
            product_id: "prod-latte",
            name: "Iced Latte",
            price: 0,
            quantity: 1,
            sugar: 50,
          },
        ],
      },
    ];

    const summary = computeOwnerAnalytics({
      window,
      allOrders: mixedAndSpecial,
      products: PRODUCTS,
      categories: CATEGORIES,
    });

    expect(summary.kpis.grossRevenue).toBe(30000);
    expect(summary.kpis.avgPerOrder).toBe(30000);
    expect(summary.payments.cashNetRevenue).toBe(10000);
    expect(summary.payments.abaRevenue).toBe(20000);
    expect(summary.payments.pendingRevenue).toBe(12000);
    expect(summary.payments.pendingCount).toBe(1);
    expect(summary.payments.staffCount).toBe(1);
    expect(summary.payments.cashTendered - summary.payments.changeReturned).toBe(
      summary.payments.cashNetRevenue
    );
  });

  it("reconciles 3-way multi-tender order_payments (Cash + ABA + ACLEDA) to the exact Riel", () => {
    const threeWayOrder: AnalyticsOrderRecord = {
      order_id: "o-3way",
      created_at: "2027-01-02T02:15:00.000Z",
      total: 36000,
      is_completed: true,
      payment_method: "mixed",
      qr_bank: null,
      cash_received: 10000,
      change_given: 0,
      qr_amount: 26000,
      order_payments: [
        { method: "cash", amount: 10000 },
        { method: "aba", amount: 12000 },
        { method: "acleda", amount: 14000 },
      ],
      order_items: [
        {
          product_id: "prod-latte",
          name: "Iced Latte",
          price: 12000,
          quantity: 3,
          sugar: 50,
        },
      ],
    };

    const summary = computeOwnerAnalytics({
      window,
      allOrders: [threeWayOrder],
      products: PRODUCTS,
      categories: CATEGORIES,
    });

    expect(summary.kpis.grossRevenue).toBe(36000);
    expect(summary.payments.cashNetRevenue).toBe(10000);
    expect(summary.payments.abaRevenue).toBe(12000);
    expect(summary.payments.acledaRevenue).toBe(14000);
    expect(
      summary.payments.cashNetRevenue +
        summary.payments.abaRevenue +
        summary.payments.acledaRevenue
    ).toBe(summary.kpis.grossRevenue);
  });
});
