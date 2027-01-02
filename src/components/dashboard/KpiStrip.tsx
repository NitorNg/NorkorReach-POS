import type { DashboardKpis, DisplayCurrency } from "../../types";
import {
  formatAnalyticsMoney,
  formatSecondaryMoney,
} from "../../utils/analytics";
import DeltaText from "./DeltaText";

interface KpiStripProps {
  kpis: DashboardKpis;
  dayCount: number;
  currency: DisplayCurrency;
  showCompare: boolean;
}

export default function KpiStrip({
  kpis,
  dayCount,
  currency,
  showCompare,
}: KpiStripProps) {
  const ordersSubtitle =
    dayCount === 1
      ? kpis.activeOrdersCount > 0
        ? `${kpis.activeOrdersCount} in progress · ${kpis.orderCount - kpis.activeOrdersCount} completed`
        : "All completed"
      : `${kpis.ordersPerDayAvg.toFixed(1)} / day avg`;

  return (
    <section
      aria-label="Key performance metrics"
      className="bg-white border border-[#E2D9CE] rounded-[6px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EAE2D9]"
    >
      <div className="p-5 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="uppercase tracking-wider font-medium text-[#8B7B6E]">
            Gross Revenue
          </span>
          {showCompare && <DeltaText pct={kpis.revenueDeltaPct} />}
        </div>
        <div className="text-2xl font-semibold text-[#2B2119] tabular-nums tracking-tight">
          {formatAnalyticsMoney(kpis.grossRevenue, currency)}
        </div>
        <div className="text-xs text-[#8B7B6E] tabular-nums">
          {formatSecondaryMoney(kpis.grossRevenue, currency)}
        </div>
      </div>

      <div className="p-5 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="uppercase tracking-wider font-medium text-[#8B7B6E]">
            Orders
          </span>
          {showCompare && <DeltaText pct={kpis.orderDeltaPct} />}
        </div>
        <div className="text-2xl font-semibold text-[#2B2119] tabular-nums tracking-tight">
          {kpis.orderCount.toLocaleString("en-US")}
        </div>
        <div className="text-xs text-[#8B7B6E] tabular-nums">
          {ordersSubtitle}
        </div>
      </div>

      <div className="p-5 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="uppercase tracking-wider font-medium text-[#8B7B6E]">
            Cups Sold
          </span>
          {showCompare && <DeltaText pct={kpis.cupsDeltaPct} />}
        </div>
        <div className="text-2xl font-semibold text-[#2B2119] tabular-nums tracking-tight">
          {kpis.cupsSold.toLocaleString("en-US")}
        </div>
        <div className="text-xs text-[#8B7B6E] tabular-nums">
          {kpis.cupsPerOrder.toFixed(2)} cups / order
        </div>
      </div>

      <div className="p-5 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="uppercase tracking-wider font-medium text-[#8B7B6E]">
            Avg. per Order
          </span>
          {showCompare && <DeltaText pct={kpis.avgPerOrderDeltaPct} />}
        </div>
        <div className="text-2xl font-semibold text-[#2B2119] tabular-nums tracking-tight">
          {formatAnalyticsMoney(kpis.avgPerOrder, currency)}
        </div>
        <div className="text-xs text-[#8B7B6E] tabular-nums">
          {formatSecondaryMoney(kpis.avgPerOrder, currency)} spend / order
        </div>
      </div>
    </section>
  );
}
