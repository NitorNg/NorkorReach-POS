import { FiDownload, FiRefreshCw } from "react-icons/fi";
import { GiHamburgerMenu } from "react-icons/gi";
import Datepicker from "react-tailwindcss-datepicker";
import type {
  AnalyticsDateRange,
  AnalyticsPreset,
  DisplayCurrency,
} from "../../types";

interface DashboardHeaderProps {
  preset: AnalyticsPreset;
  dateRange: AnalyticsDateRange;
  currency: DisplayCurrency;
  showCompare: boolean;
  isRefreshing: boolean;
  canExport: boolean;
  onOpenSidebar: () => void;
  onSelectPreset: (preset: Exclude<AnalyticsPreset, "custom">) => void;
  onSelectCustomRange: (range: AnalyticsDateRange) => void;
  onToggleCurrency: () => void;
  onToggleCompare: () => void;
  onRefresh: () => void;
  onExportCsv: () => void;
}

const PRESETS: Array<{ id: Exclude<AnalyticsPreset, "custom">; label: string }> = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "month", label: "Month" },
];

export default function DashboardHeader({
  preset,
  dateRange,
  currency,
  showCompare,
  isRefreshing,
  canExport,
  onOpenSidebar,
  onSelectPreset,
  onSelectCustomRange,
  onToggleCurrency,
  onToggleCompare,
  onRefresh,
  onExportCsv,
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5DDD3]">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="w-8 h-8 rounded-[4px] border border-[#DFD5CA] bg-white hover:bg-[#F2ECE5] flex items-center justify-center text-[#2B2119] transition cursor-pointer shrink-0"
          aria-label="Open menu"
        >
          <GiHamburgerMenu size={16} />
        </button>

        {/* Quick Range Presets */}
        <div
          className="inline-flex rounded-[4px] border border-[#DFD5CA] bg-white divide-x divide-[#EAE2D9] overflow-hidden shrink-0"
          role="group"
          aria-label="Date range presets"
        >
          {PRESETS.map((p) => {
            const active = preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPreset(p.id)}
                className={`h-8 px-2.5 text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-[#2B2119] text-white"
                    : "text-[#6B4A35] hover:bg-[#FAF7F3]"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Selectable Date Range Picker */}
        <div className="w-[205px] sm:w-[216px] shrink-0">
          <Datepicker
            primaryColor="amber"
            value={dateRange}
            onChange={(val) =>
              onSelectCustomRange(val ?? { startDate: null, endDate: null })
            }
            useRange={true}
            asSingle={false}
            showShortcuts={true}
            showFooter={true}
            displayFormat="DD/MM/YYYY"
            separator=" – "
            placeholder="Select date range"
            maxDate={new Date()}
            readOnly
            containerClassName="relative w-full"
            inputClassName="w-full h-8 pl-2.5 pr-8 rounded-[4px] border border-[#DFD5CA] bg-white text-xs font-medium text-[#2B2119] placeholder:text-[#8B7B6E] tabular-nums focus:outline-none focus:border-[#6B4A35] cursor-pointer"
            toggleClassName="absolute right-0 top-0 h-8 px-2 text-[#8B7B6E] hover:text-[#2B2119] focus:outline-none cursor-pointer"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Currency Toggle */}
        <button
          type="button"
          onClick={onToggleCurrency}
          className="h-8 px-2.5 rounded-[4px] border border-[#DFD5CA] bg-white hover:bg-[#FAF7F3] text-xs font-medium text-[#2B2119] tabular-nums whitespace-nowrap transition cursor-pointer"
          title="Switch display currency ($1 = 4,000៛)"
        >
          {currency === "KHR" ? "KHR ៛" : "USD $"}
        </button>

        {/* Compare Previous Period Toggle */}
        <button
          type="button"
          onClick={onToggleCompare}
          className={`h-8 px-2.5 rounded-[4px] border text-xs font-medium whitespace-nowrap transition cursor-pointer ${
            showCompare
              ? "border-[#6B4A35] bg-[#F5EFE8] text-[#2B2119]"
              : "border-[#DFD5CA] bg-white text-[#8B7B6E] hover:bg-[#FAF7F3]"
          }`}
        >
          {showCompare ? "✓ Compare prev" : "Compare prev"}
        </button>

        {/* Refresh */}
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="h-8 w-8 rounded-[4px] border border-[#DFD5CA] bg-white hover:bg-[#FAF7F3] text-xs font-medium text-[#2B2119] inline-flex items-center justify-center transition cursor-pointer disabled:opacity-60 shrink-0"
          aria-label="Refresh analytics"
          title="Refresh analytics"
        >
          <FiRefreshCw
            size={13}
            className={isRefreshing ? "animate-spin" : ""}
          />
        </button>

        {/* Export CSV */}
        <button
          type="button"
          onClick={onExportCsv}
          disabled={!canExport}
          className="h-8 px-3 rounded-[4px] bg-[#6B4A35] hover:bg-[#583B29] text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer disabled:opacity-50 shrink-0"
        >
          <FiDownload size={13} />
          <span>Export CSV</span>
        </button>
      </div>
    </header>
  );
}
