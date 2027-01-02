import React from "react";
import type { ChartMetric, DisplayCurrency, TrendPoint } from "../../types";
import {
  formatAnalyticsMoney,
  formatCompactAxisMoney,
} from "../../utils/analytics";

interface RevenueTrajectoryChartProps {
  points: readonly TrendPoint[];
  granularity: "hour" | "day";
  metric: ChartMetric;
  currency: DisplayCurrency;
  showCompare: boolean;
  onChangeMetric: (metric: ChartMetric) => void;
}

export default function RevenueTrajectoryChart({
  points,
  granularity,
  metric,
  currency,
  showCompare,
  onChangeMetric,
}: RevenueTrajectoryChartProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  const isRev = metric === "revenue";
  const values = points.map((p) => (isRev ? p.revenue : p.orders));
  const prevValues = points.map((p) => (isRev ? p.prevRevenue : p.prevOrders));
  const rawMax = Math.max(
    ...values,
    ...(showCompare ? prevValues : [0]),
    0
  );
  const maxVal = rawMax > 0 ? rawMax * 1.15 : 1;

  const w = 640;
  const h = 220;
  const padL = 50;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const xAt = (i: number) =>
    points.length <= 1
      ? padL + plotW / 2
      : padL + (i / (points.length - 1)) * plotW;
  const yAt = (v: number) => padT + plotH - (v / maxVal) * plotH;

  const linePts = values.map((v, i) => `${xAt(i)},${yAt(v)}`).join(" ");
  const prevPts = prevValues.map((v, i) => `${xAt(i)},${yAt(v)}`).join(" ");
  const areaPts =
    points.length > 0
      ? `${xAt(0)},${padT + plotH} ${linePts} ${xAt(points.length - 1)},${padT + plotH}`
      : "";

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const labelStride =
    points.length <= 8 ? 1 : Math.ceil(points.length / 7);

  const hovered =
    activeIndex !== null && activeIndex >= 0 && activeIndex < points.length
      ? points[activeIndex]
      : null;

  const hasData = rawMax > 0;

  return (
    <div className="h-full bg-white border border-[#E2D9CE] rounded-[6px] p-5 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#2B2119]">
            {isRev ? "Gross Revenue Trajectory" : "Order Volume Trajectory"}
          </h2>
          {hovered ? (
            <div className="text-xs text-[#2B2119] mt-0.5 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-semibold">{hovered.fullLabel}:</span>
              <span className="font-semibold text-[#B4532A]">
                {isRev
                  ? formatAnalyticsMoney(hovered.revenue, currency)
                  : `${hovered.orders.toLocaleString("en-US")} orders`}
              </span>
              {showCompare && (
                <span className="text-[#8B7B6E]">
                  vs prev{" "}
                  {isRev
                    ? formatAnalyticsMoney(hovered.prevRevenue, currency)
                    : `${hovered.prevOrders.toLocaleString("en-US")}`}{" "}
                  ({hovered.prevFullLabel})
                </span>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#8B7B6E] mt-0.5">
              {granularity === "hour" ? "Hourly" : "Daily"} solid line: current
              {showCompare ? " · Dashed: previous period" : ""} · Hover points to inspect
            </p>
          )}
        </div>

        <div
          className="inline-flex rounded-[4px] border border-[#DFD5CA] bg-white divide-x divide-[#EAE2D9] overflow-hidden text-xs shrink-0"
          role="group"
          aria-label="Chart metric"
        >
          <button
            type="button"
            onClick={() => onChangeMetric("revenue")}
            className={`px-2.5 py-1 font-medium transition cursor-pointer ${
              isRev
                ? "bg-[#2B2119] text-white"
                : "text-[#6B4A35] hover:bg-[#FAF7F3]"
            }`}
          >
            Revenue
          </button>
          <button
            type="button"
            onClick={() => onChangeMetric("orders")}
            className={`px-2.5 py-1 font-medium transition cursor-pointer ${
              !isRev
                ? "bg-[#2B2119] text-white"
                : "text-[#6B4A35] hover:bg-[#FAF7F3]"
            }`}
          >
            Orders
          </button>
        </div>
      </div>

      {hasData ? (
        <div
          className="w-full overflow-x-auto"
          onMouseLeave={() => setActiveIndex(null)}
        >
          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="w-full min-w-[460px] h-auto overflow-visible"
            role="img"
            aria-label={isRev ? "Gross revenue chart" : "Order volume chart"}
          >
            <defs>
              <linearGradient id="espressoAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6B4A35" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#6B4A35" stopOpacity="0" />
              </linearGradient>
            </defs>

            {yTicks.map((t) => {
              const y = padT + plotH * (1 - t);
              const val = maxVal * t;
              const tickLabel = isRev
                ? formatCompactAxisMoney(val, currency)
                : String(Math.round(val));
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={w - padR}
                    y2={y}
                    stroke={t === 0 ? "#DFD5CA" : "#EFE9E2"}
                    strokeWidth={1}
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="#8B7B6E"
                    fontSize={11}
                    className="tabular-nums"
                  >
                    {tickLabel}
                  </text>
                </g>
              );
            })}

            {areaPts && <polygon points={areaPts} fill="url(#espressoAreaGrad)" />}

            {showCompare && points.length > 1 && (
              <polyline
                points={prevPts}
                fill="none"
                stroke="#BDB0A3"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
            )}

            {points.length > 1 && (
              <polyline
                points={linePts}
                fill="none"
                stroke="#2B2119"
                strokeWidth={2}
              />
            )}

            {activeIndex !== null && activeIndex < points.length && (
              <line
                x1={xAt(activeIndex)}
                y1={padT}
                x2={xAt(activeIndex)}
                y2={padT + plotH}
                stroke="#B4532A"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
            )}

            {points.map((pt, i) => {
              const cx = xAt(i);
              const cy = yAt(values[i]);
              const isActive = activeIndex === i;
              const showXLabel =
                i === 0 || i === points.length - 1 || i % labelStride === 0;
              const hitWidth =
                points.length > 1 ? plotW / points.length : plotW;

              return (
                <g
                  key={pt.key}
                  onMouseEnter={() => setActiveIndex(i)}
                  className="cursor-pointer"
                >
                  <rect
                    x={cx - hitWidth / 2}
                    y={padT}
                    width={Math.max(16, hitWidth)}
                    height={plotH + 10}
                    fill="transparent"
                  />
                  {points.length <= 31 || isActive ? (
                    <rect
                      x={cx - (isActive ? 4 : 3)}
                      y={cy - (isActive ? 4 : 3)}
                      width={isActive ? 8 : 6}
                      height={isActive ? 8 : 6}
                      fill={isActive ? "#B4532A" : "#FFFFFF"}
                      stroke="#B4532A"
                      strokeWidth={2}
                    />
                  ) : null}
                  {showXLabel && (
                    <text
                      x={cx}
                      y={h - 8}
                      textAnchor="middle"
                      fill={isActive ? "#2B2119" : "#8B7B6E"}
                      fontSize={11}
                      fontWeight={isActive ? 600 : 400}
                      className="tabular-nums"
                    >
                      {pt.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        <div className="h-[220px] flex items-center justify-center border border-dashed border-[#E5DDD3] rounded-[4px] text-xs text-[#8B7B6E]">
          No orders recorded in this date range.
        </div>
      )}
    </div>
  );
}
