import { Link } from "react-router-dom";
import type { CustomizationSummary, InventoryItem } from "../../types";
import { getStockStatus } from "../../utils/inventory";

interface CraftAndStockRowProps {
  customizations: CustomizationSummary;
  stockExceptions: readonly InventoryItem[];
  outOfStockCount: number;
  lowStockCount: number;
  totalInventoryCount: number;
}

export default function CraftAndStockRow({
  customizations,
  stockExceptions,
  outOfStockCount,
  lowStockCount,
  totalInventoryCount,
}: CraftAndStockRowProps) {
  const maxSweetShare = Math.max(
    ...customizations.sweetnessBuckets.map((b) => b.sharePct),
    1
  );

  const visibleStock = stockExceptions.slice(0, 5);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Customization & Sweetness Profile */}
      <div className="lg:col-span-6 bg-white border border-[#E2D9CE] rounded-[6px] p-5 flex flex-col justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-[#2B2119]">
            Customization &amp; Sweetness Profile
          </h2>
          <p className="text-xs text-[#8B7B6E] mt-0.5 tabular-nums">
            {customizations.topSweetnessLabel
              ? `${customizations.topSweetnessLabel} sweetness leads at ${customizations.topSweetnessSharePct.toFixed(0)}% of ${customizations.totalCustomizedCups.toLocaleString("en-US")} customized cups`
              : "No sweetness customization data recorded in this range"}
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="grid grid-cols-7 gap-2 items-end h-24 border-b border-[#DFD5CA] pb-1.5">
              {customizations.sweetnessBuckets.map((bucket) => {
                const heightPct =
                  bucket.cups > 0
                    ? Math.max(
                        8,
                        Math.round((bucket.sharePct / maxSweetShare) * 100)
                      )
                    : 0;
                return (
                  <div
                    key={bucket.level}
                    className="flex flex-col items-center justify-end h-full gap-1"
                    title={`${bucket.label} sweetness: ${bucket.cups} cups (${bucket.sharePct.toFixed(1)}%)`}
                  >
                    <span
                      className={`text-[11px] tabular-nums ${
                        bucket.isPeak
                          ? "font-semibold text-[#2B2119]"
                          : "text-[#8B7B6E]"
                      }`}
                    >
                      {Math.round(bucket.sharePct)}%
                    </span>
                    <div
                      className={`w-full ${
                        bucket.isPeak ? "bg-[#2B2119]" : "bg-[#D5C9BD]"
                      }`}
                      style={{
                        height: `${heightPct}%`,
                        borderRadius: "1px 1px 0 0",
                      }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-7 gap-2 text-center text-xs text-[#6B4A35] tabular-nums pt-1.5">
              {customizations.sweetnessBuckets.map((b) => (
                <span key={b.level}>{b.label}</span>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#EFE9E2] grid grid-cols-3 divide-x divide-[#EFE9E2] text-xs">
            {customizations.sweetenerShares.map((s, idx) => (
              <div
                key={s.sweetener}
                className={
                  idx === 0 ? "pr-3" : idx === 1 ? "px-3" : "pl-3"
                }
              >
                <div className="text-[#8B7B6E]">{s.sweetener}</div>
                <div className="font-semibold text-[#2B2119] tabular-nums mt-0.5">
                  {s.sharePct.toFixed(1)}%{" "}
                  <span className="font-normal text-[#8B7B6E]">
                    ({s.cups})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inventory Exceptions */}
      <div className="lg:col-span-6 bg-white border border-[#E2D9CE] rounded-[6px] p-5 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#2B2119]">
                Inventory Exceptions
              </h2>
              <p className="text-xs text-[#8B7B6E] mt-0.5 tabular-nums">
                {outOfStockCount} out of stock · {lowStockCount} below threshold
                {totalInventoryCount > 0
                  ? ` · ${totalInventoryCount} tracked`
                  : ""}
              </p>
            </div>
            <Link
              to="/inventory"
              className="text-xs font-medium text-[#6B4A35] hover:text-[#2B2119] underline underline-offset-4 shrink-0"
            >
              Open Inventory →
            </Link>
          </div>

          {visibleStock.length > 0 ? (
            <div className="divide-y divide-[#EFE9E2] border-t border-[#EFE9E2] text-xs">
              {visibleStock.map((item) => {
                const status = getStockStatus(item);
                const isOut = status === "out";
                return (
                  <div
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[#2B2119] truncate">
                        {item.name}
                      </div>
                      <div className="text-[#8B7B6E] tabular-nums">
                        {item.category} · Min {item.low_threshold} {item.unit}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-semibold text-[#2B2119] tabular-nums">
                        {item.quantity} {item.unit}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] border text-xs font-semibold ${
                          isOut
                            ? "border-[#E5B8B6] bg-[#FCF4F4] text-[#A63A37]"
                            : "border-[#E6D1A8] bg-[#FDF9F0] text-[#8F6014]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-[1px] ${
                            isOut ? "bg-[#A63A37]" : "bg-[#C58A22]"
                          }`}
                        />
                        {isOut ? "Out" : "Low"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center border border-dashed border-[#E5DDD3] rounded-[4px] text-xs text-[#2A6F44] bg-[#F7FBF8]">
              All tracked inventory items are currently in stock.
            </div>
          )}
        </div>

        {stockExceptions.length > visibleStock.length && (
          <div className="pt-2 border-t border-[#EFE9E2] text-xs text-[#8B7B6E] flex items-center justify-between">
            <span>
              +{stockExceptions.length - visibleStock.length} more items need
              attention
            </span>
            <Link
              to="/inventory"
              className="font-medium text-[#6B4A35] hover:text-[#2B2119] underline underline-offset-4"
            >
              Review all
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
