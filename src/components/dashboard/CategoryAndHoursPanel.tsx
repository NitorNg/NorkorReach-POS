import React from "react";
import type {
  CategoryMixRow,
  DisplayCurrency,
  HourlyBucket,
} from "../../types";
import {
  formatAnalyticsMoney,
  formatHourRangeLabel,
} from "../../utils/analytics";

interface CategoryAndHoursPanelProps {
  categories: readonly CategoryMixRow[];
  hourlyRhythm: readonly HourlyBucket[];
  peakHourWindow: string | null;
  currency: DisplayCurrency;
}

const CATEGORY_SWATCHES = [
  "#2B2119",
  "#6B4A35",
  "#B4532A",
  "#9B8774",
  "#C7BBB0",
] as const;

export default function CategoryAndHoursPanel({
  categories,
  hourlyRhythm,
  peakHourWindow,
  currency,
}: CategoryAndHoursPanelProps) {
  const [hoveredHour, setHoveredHour] = React.useState<number | null>(null);

  const maxHourOrders = Math.max(...hourlyRhythm.map((h) => h.orders), 0);
  const activeBucket =
    hoveredHour !== null
      ? (hourlyRhythm.find((h) => h.hour === hoveredHour) ?? null)
      : null;

  return (
    <div className="h-full bg-white border border-[#E2D9CE] rounded-[6px] p-5 space-y-6">
      {/* Category Mix */}
      <div>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-sm font-semibold text-[#2B2119]">Category Mix</h2>
          <span className="text-xs text-[#8B7B6E]">Share of gross revenue</span>
        </div>

        {categories.length > 0 ? (
          <div className="space-y-2.5 text-xs">
            {categories.map((cat, idx) => (
              <div key={cat.name} className="space-y-1">
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-[#2B2119] truncate">
                    {cat.name}
                  </span>
                  <span className="tabular-nums text-[#8B7B6E] shrink-0">
                    <strong className="text-[#2B2119] font-semibold">
                      {formatAnalyticsMoney(cat.revenue, currency)}
                    </strong>{" "}
                    · {cat.sharePct.toFixed(1)}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-[#EFE9E2] overflow-hidden">
                  <div
                    className="h-full"
                    style={{
                      width: `${Math.max(2, cat.sharePct)}%`,
                      backgroundColor:
                        CATEGORY_SWATCHES[idx % CATEGORY_SWATCHES.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-[#8B7B6E] border border-dashed border-[#E5DDD3] rounded-[4px]">
            No category data yet.
          </div>
        )}
      </div>

      {/* Hourly Order Rhythm */}
      <div className="pt-5 border-t border-[#EAE2D9]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="text-sm font-semibold text-[#2B2119]">
            Hourly Order Rhythm
          </h2>
          {activeBucket ? (
            <span className="text-xs font-semibold text-[#2B2119] tabular-nums">
              {formatHourRangeLabel(activeBucket.hour)} · {activeBucket.orders}{" "}
              {activeBucket.orders === 1 ? "order" : "orders"} (
              {formatAnalyticsMoney(activeBucket.revenue, currency)})
            </span>
          ) : peakHourWindow ? (
            <span className="text-xs font-semibold text-[#B4532A] tabular-nums">
              Peak {peakHourWindow}
            </span>
          ) : (
            <span className="text-xs text-[#8B7B6E]">No orders</span>
          )}
        </div>

        <div
          className="overflow-x-auto"
          onMouseLeave={() => setHoveredHour(null)}
        >
          <div
            className="grid gap-1.5 items-end h-24 pt-2 border-b border-[#DFD5CA] pb-1.5 min-w-[280px]"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, hourlyRhythm.length)}, minmax(0, 1fr))`,
            }}
          >
            {hourlyRhythm.map((pt) => {
              const heightPct =
                maxHourOrders > 0
                  ? Math.max(
                      pt.orders > 0 ? 8 : 0,
                      Math.round((pt.orders / maxHourOrders) * 100)
                    )
                  : 0;
              const isHovered = hoveredHour === pt.hour;
              return (
                <button
                  key={pt.hour}
                  type="button"
                  onMouseEnter={() => setHoveredHour(pt.hour)}
                  onFocus={() => setHoveredHour(pt.hour)}
                  className="flex flex-col items-center justify-end h-full cursor-pointer focus:outline-none"
                  aria-label={`${formatHourRangeLabel(pt.hour)}: ${pt.orders} orders`}
                >
                  <div
                    className={`w-full transition-colors ${
                      isHovered
                        ? "bg-[#2B2119]"
                        : pt.isPeak
                          ? "bg-[#B4532A]"
                          : "bg-[#C7BBB0]"
                    }`}
                    style={{
                      height: `${heightPct}%`,
                      borderRadius: "1px 1px 0 0",
                    }}
                  />
                </button>
              );
            })}
          </div>

          <div
            className="grid gap-1.5 text-center pt-1.5 text-[11px] text-[#8B7B6E] tabular-nums min-w-[280px]"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, hourlyRhythm.length)}, minmax(0, 1fr))`,
            }}
          >
            {hourlyRhythm.map((pt, idx) => {
              const showLabel =
                hourlyRhythm.length <= 12 ||
                idx % 2 === 0 ||
                idx === hourlyRhythm.length - 1;
              return (
                <span
                  key={pt.hour}
                  className={
                    hoveredHour === pt.hour
                      ? "font-semibold text-[#2B2119]"
                      : ""
                  }
                >
                  {showLabel ? pt.label : ""}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
