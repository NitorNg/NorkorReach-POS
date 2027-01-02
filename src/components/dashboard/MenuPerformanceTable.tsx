import React from "react";
import type {
  DisplayCurrency,
  MenuPerformanceRow,
  MenuRankView,
  MenuSortKey,
} from "../../types";
import { formatAnalyticsMoney } from "../../utils/analytics";
import DeltaText from "./DeltaText";

interface MenuPerformanceTableProps {
  rows: readonly MenuPerformanceRow[];
  currency: DisplayCurrency;
  showCompare: boolean;
}

const COLLAPSED_LIMIT = 6;

export default function MenuPerformanceTable({
  rows,
  currency,
  showCompare,
}: MenuPerformanceTableProps) {
  const [view, setView] = React.useState<MenuRankView>("top");
  const [sortKey, setSortKey] = React.useState<MenuSortKey>("revenue");
  const [expanded, setExpanded] = React.useState(false);

  const sorted = [...rows].sort((a, b) => {
    const diff = sortKey === "revenue" ? b.revenue - a.revenue : b.cups - a.cups;
    return view === "top" ? diff : -diff;
  });

  const visibleRows = expanded ? sorted : sorted.slice(0, COLLAPSED_LIMIT);
  const maxMetric = Math.max(
    ...rows.map((r) => (sortKey === "revenue" ? r.revenue : r.cups)),
    1
  );

  return (
    <div className="h-full bg-white border border-[#E2D9CE] rounded-[6px] p-5 flex flex-col justify-between gap-3">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#2B2119]">
              Menu Performance
            </h2>
            <p className="text-xs text-[#8B7B6E]">
              Ranked contribution across {rows.length} sold{" "}
              {rows.length === 1 ? "item" : "items"}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <div
              className="inline-flex rounded-[4px] border border-[#DFD5CA] bg-white divide-x divide-[#EAE2D9] overflow-hidden"
              role="group"
              aria-label="Menu ranking direction"
            >
              <button
                type="button"
                onClick={() => setView("top")}
                className={`px-2.5 py-1 font-medium transition cursor-pointer ${
                  view === "top"
                    ? "bg-[#2B2119] text-white"
                    : "text-[#6B4A35] hover:bg-[#FAF7F3]"
                }`}
              >
                Top
              </button>
              <button
                type="button"
                onClick={() => setView("slow")}
                className={`px-2.5 py-1 font-medium transition cursor-pointer ${
                  view === "slow"
                    ? "bg-[#2B2119] text-white"
                    : "text-[#6B4A35] hover:bg-[#FAF7F3]"
                }`}
              >
                Slow
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setSortKey((prev) => (prev === "revenue" ? "cups" : "revenue"))
              }
              className="px-2.5 py-1 rounded-[4px] border border-[#DFD5CA] bg-white text-[#2B2119] hover:bg-[#FAF7F3] font-medium transition cursor-pointer"
            >
              By {sortKey === "revenue" ? "Revenue" : "Cups"}
            </button>
          </div>
        </div>

        {visibleRows.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-y border-[#E5DDD3] bg-[#FAF7F3] text-[#8B7B6E] uppercase tracking-wider">
                  <th className="py-2 pl-2 pr-3 font-semibold w-8">#</th>
                  <th className="py-2 pr-3 font-semibold">Item</th>
                  <th className="py-2 px-3 font-semibold text-right">Cups</th>
                  <th className="py-2 px-3 font-semibold text-right">
                    Revenue
                  </th>
                  {showCompare && (
                    <th className="py-2 pl-3 pr-2 font-semibold text-right">
                      Delta
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9E2]">
                {visibleRows.map((row, index) => {
                  const metricVal =
                    sortKey === "revenue" ? row.revenue : row.cups;
                  const barWidth = Math.max(
                    4,
                    Math.round((metricVal / maxMetric) * 100)
                  );
                  return (
                    <tr
                      key={row.key}
                      className="hover:bg-[#FAF7F3]/70 transition"
                    >
                      <td className="py-2.5 pl-2 pr-3 text-[#8B7B6E] tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-[#2B2119]">
                          {row.name}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-24 h-1 bg-[#EFE9E2] overflow-hidden">
                            <div
                              className="h-full bg-[#6B4A35]"
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                          <span className="text-[#8B7B6E]">{row.category}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-medium text-[#2B2119] tabular-nums">
                        {row.cups.toLocaleString("en-US")}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-[#2B2119] tabular-nums">
                        {formatAnalyticsMoney(row.revenue, currency)}
                      </td>
                      {showCompare && (
                        <td className="py-2.5 pl-3 pr-2 text-right">
                          <DeltaText pct={row.deltaPct} />
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center border border-dashed border-[#E5DDD3] rounded-[4px] text-xs text-[#8B7B6E]">
            No drink sales recorded for this range.
          </div>
        )}
      </div>

      {rows.length > COLLAPSED_LIMIT && (
        <div className="pt-2 border-t border-[#EFE9E2] flex justify-end">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs font-medium text-[#6B4A35] hover:text-[#2B2119] underline underline-offset-4 cursor-pointer"
          >
            {expanded
              ? `Show top ${COLLAPSED_LIMIT}`
              : `View all ${rows.length} items`}
          </button>
        </div>
      )}
    </div>
  );
}
