import React from "react";
import { FiLock } from "react-icons/fi";
import { GiHamburgerMenu } from "react-icons/gi";
import { Link } from "react-router-dom";
import { useOwnerAnalytics } from "../hooks/useOwnerAnalytics";
import { useOwnerGuard } from "../hooks/useOwnerGuard";
import type { ChartMetric, DisplayCurrency } from "../types";
import { buildAnalyticsCsv } from "../utils/analytics";
import CategoryAndHoursPanel from "./dashboard/CategoryAndHoursPanel";
import CraftAndStockRow from "./dashboard/CraftAndStockRow";
import DashboardHeader from "./dashboard/DashboardHeader";
import KpiStrip from "./dashboard/KpiStrip";
import MenuPerformanceTable from "./dashboard/MenuPerformanceTable";
import PaymentReconciliationCard from "./dashboard/PaymentReconciliationCard";
import RevenueTrajectoryChart from "./dashboard/RevenueTrajectoryChart";
import Sidebar from "./Sidebar";

export default function OwnerDashboard() {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [currency, setCurrency] = React.useState<DisplayCurrency>("KHR");
  const [showCompare, setShowCompare] = React.useState(true);
  const [chartMetric, setChartMetric] = React.useState<ChartMetric>("revenue");

  const { status, errorMsg } = useOwnerGuard();
  const isAuthorized = status === "authorized";

  const {
    preset,
    dateRange,
    selectPreset,
    selectCustomRange,
    summary,
    stockExceptions,
    outOfStockCount,
    lowStockCount,
    totalInventoryCount,
    isLoading,
    isRefreshing,
    error,
    refetch,
  } = useOwnerAnalytics({ enabled: isAuthorized });

  function handleExportCsv() {
    const csv = buildAnalyticsCsv(summary);
    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `nokorreach-analytics-${summary.window.startKey}_to_${summary.window.endKey}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="w-full min-h-screen bg-[#F7F4F0] text-[#2B2119] px-5 sm:px-8 py-6 sm:py-7">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="max-w-[1200px] mx-auto space-y-5">
        {!isAuthorized ? (
          <>
            <header className="flex items-center justify-between gap-4 pb-5 border-b border-[#E5DDD3]">
              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="w-8 h-8 rounded-[4px] border border-[#DFD5CA] bg-white hover:bg-[#F2ECE5] flex items-center justify-center text-[#2B2119] transition cursor-pointer"
                  aria-label="Open menu"
                >
                  <GiHamburgerMenu size={16} />
                </button>
                <h1 className="text-xl font-semibold tracking-tight text-[#2B2119]">
                  Owner Analytics
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] border border-[#DFD5CA] bg-[#F5F0EA] text-[11px] font-semibold uppercase tracking-wider text-[#6B4A35]">
                  <FiLock size={10} />
                  <span>Owner</span>
                </span>
              </div>
            </header>

            {status === "verifying" ? (
              <div className="bg-white border border-[#E2D9CE] rounded-[6px] py-24 flex items-center justify-center">
                <div className="w-7 h-7 border-[3px] border-[#E5DBD0] border-t-[#6B4A35] rounded-full animate-spin" />
              </div>
            ) : (
              <div className="bg-white border border-[#E2D9CE] rounded-[6px] p-10 text-center space-y-3">
                <div className="w-11 h-11 mx-auto rounded-[6px] bg-[#FCF4F4] border border-[#E5B8B6] text-[#A63A37] flex items-center justify-center">
                  <FiLock size={20} />
                </div>
                <h2 className="text-base font-semibold text-[#2B2119]">
                  Owner Access Required
                </h2>
                <p className="text-sm text-[#8B7B6E] max-w-md mx-auto">
                  {errorMsg ||
                    "This page is restricted to owner accounts. Sign in with an owner account to continue."}
                </p>
                <div className="pt-2">
                  <Link
                    to="/"
                    className="inline-flex items-center justify-center h-9 px-4 rounded-[4px] bg-[#6B4A35] hover:bg-[#583B29] text-white text-xs font-semibold transition"
                  >
                    Back to Orders
                  </Link>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <DashboardHeader
              preset={preset}
              dateRange={dateRange}
              currency={currency}
              showCompare={showCompare}
              isRefreshing={isRefreshing}
              canExport={!isLoading}
              onOpenSidebar={() => setSidebarOpen(true)}
              onSelectPreset={selectPreset}
              onSelectCustomRange={selectCustomRange}
              onToggleCurrency={() =>
                setCurrency((prev) => (prev === "KHR" ? "USD" : "KHR"))
              }
              onToggleCompare={() => setShowCompare((prev) => !prev)}
              onRefresh={() => void refetch()}
              onExportCsv={handleExportCsv}
            />

            {error && (
              <div className="bg-[#FCF4F4] border border-[#E5B8B6] rounded-[6px] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A63A37]">
                <span>Failed to load analytics: {error}</span>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="px-3 py-1 rounded-[4px] border border-[#E5B8B6] bg-white font-semibold hover:bg-[#FAF0F0] cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {isLoading ? (
              <div className="space-y-5" aria-busy="true">
                <div className="bg-white border border-[#E2D9CE] rounded-[6px] h-28 animate-pulse" />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-8 bg-white border border-[#E2D9CE] rounded-[6px] h-72 animate-pulse" />
                  <div className="lg:col-span-4 bg-white border border-[#E2D9CE] rounded-[6px] h-72 animate-pulse" />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 bg-white border border-[#E2D9CE] rounded-[6px] h-80 animate-pulse" />
                  <div className="lg:col-span-5 bg-white border border-[#E2D9CE] rounded-[6px] h-80 animate-pulse" />
                </div>
              </div>
            ) : (
              <div
                className={`space-y-5 transition-opacity ${
                  isRefreshing ? "opacity-75" : "opacity-100"
                }`}
              >
                <KpiStrip
                  kpis={summary.kpis}
                  dayCount={summary.window.dayCount}
                  currency={currency}
                  showCompare={showCompare}
                />

                <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-8">
                    <RevenueTrajectoryChart
                      points={summary.trend}
                      granularity={summary.window.granularity}
                      metric={chartMetric}
                      currency={currency}
                      showCompare={showCompare}
                      onChangeMetric={setChartMetric}
                    />
                  </div>
                  <div className="lg:col-span-4">
                    <PaymentReconciliationCard
                      payments={summary.payments}
                      currency={currency}
                    />
                  </div>
                </section>

                <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7">
                    <MenuPerformanceTable
                      rows={summary.menuPerformance}
                      currency={currency}
                      showCompare={showCompare}
                    />
                  </div>
                  <div className="lg:col-span-5">
                    <CategoryAndHoursPanel
                      categories={summary.categoryMix}
                      hourlyRhythm={summary.hourlyRhythm}
                      peakHourWindow={summary.peakHourWindow}
                      currency={currency}
                    />
                  </div>
                </section>

                <CraftAndStockRow
                  customizations={summary.customizations}
                  stockExceptions={stockExceptions}
                  outOfStockCount={outOfStockCount}
                  lowStockCount={lowStockCount}
                  totalInventoryCount={totalInventoryCount}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
