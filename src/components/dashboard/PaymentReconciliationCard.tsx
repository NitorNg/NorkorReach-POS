import type { DisplayCurrency, PaymentBreakdown } from "../../types";
import { formatAnalyticsMoney } from "../../utils/analytics";

interface PaymentReconciliationCardProps {
  payments: PaymentBreakdown;
  currency: DisplayCurrency;
}

export default function PaymentReconciliationCard({
  payments,
  currency,
}: PaymentReconciliationCardProps) {
  const total = payments.totalRevenue;
  const pct = (val: number) => (total > 0 ? (val / total) * 100 : 0);

  const abaPct = pct(payments.abaRevenue);
  const acledaPct = pct(payments.acledaRevenue);
  const qrOtherPct = pct(payments.qrOtherRevenue);
  const cashPct = pct(payments.cashNetRevenue);
  const unrecordedPct = pct(payments.unrecordedRevenue);

  return (
    <div className="h-full bg-white border border-[#E2D9CE] rounded-[6px] p-5 flex flex-col justify-between gap-4">
      <div>
        <h2 className="text-sm font-semibold text-[#2B2119]">
          Payments &amp; Cash Drawer
        </h2>
        <p className="text-xs text-[#8B7B6E] mt-0.5">
          Bank QR settlement &amp; cash net
        </p>
      </div>

      <div className="space-y-4">
        {/* Segmented Share Bar */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-[#8B7B6E]">Digital QR Share</span>
            <span className="font-semibold text-[#2B2119] tabular-nums">
              {payments.digitalSharePct.toFixed(1)}%
            </span>
          </div>
          <div className="h-2.5 w-full flex overflow-hidden bg-[#F2ECE5] rounded-[2px]">
            {abaPct > 0 && (
              <div
                style={{ width: `${abaPct}%` }}
                className="bg-[#1C556A] border-r border-white last:border-r-0"
                title={`ABA QR ${abaPct.toFixed(1)}%`}
              />
            )}
            {acledaPct > 0 && (
              <div
                style={{ width: `${acledaPct}%` }}
                className="bg-[#3E5879] border-r border-white last:border-r-0"
                title={`ACLEDA QR ${acledaPct.toFixed(1)}%`}
              />
            )}
            {qrOtherPct > 0 && (
              <div
                style={{ width: `${qrOtherPct}%` }}
                className="bg-[#5D7B8A] border-r border-white last:border-r-0"
                title={`Other QR ${qrOtherPct.toFixed(1)}%`}
              />
            )}
            {cashPct > 0 && (
              <div
                style={{ width: `${cashPct}%` }}
                className="bg-[#6B4A35] border-r border-white last:border-r-0"
                title={`Cash ${cashPct.toFixed(1)}%`}
              />
            )}
            {unrecordedPct > 0 && (
              <div
                style={{ width: `${unrecordedPct}%` }}
                className="bg-[#C7BBB0]"
                title={`Unrecorded ${unrecordedPct.toFixed(1)}%`}
              />
            )}
          </div>
        </div>

        {/* Payment Ledger Rows */}
        <div className="divide-y divide-[#EFE9E2] text-xs">
          <div className="py-2 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-medium text-[#2B2119]">
              <span className="w-2 h-2 bg-[#1C556A] shrink-0" />
              <span>ABA QR</span>
              <span className="text-[#8B7B6E] font-normal tabular-nums">
                ({payments.abaCount})
              </span>
            </span>
            <div className="text-right tabular-nums">
              <span className="font-semibold text-[#2B2119]">
                {formatAnalyticsMoney(payments.abaRevenue, currency)}
              </span>
              <span className="text-[#8B7B6E] ml-2">
                {abaPct.toFixed(1)}%
              </span>
            </div>
          </div>

          <div className="py-2 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-medium text-[#2B2119]">
              <span className="w-2 h-2 bg-[#3E5879] shrink-0" />
              <span>ACLEDA QR</span>
              <span className="text-[#8B7B6E] font-normal tabular-nums">
                ({payments.acledaCount})
              </span>
            </span>
            <div className="text-right tabular-nums">
              <span className="font-semibold text-[#2B2119]">
                {formatAnalyticsMoney(payments.acledaRevenue, currency)}
              </span>
              <span className="text-[#8B7B6E] ml-2">
                {acledaPct.toFixed(1)}%
              </span>
            </div>
          </div>

          {payments.qrOtherCount > 0 && (
            <div className="py-2 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-medium text-[#2B2119]">
                <span className="w-2 h-2 bg-[#5D7B8A] shrink-0" />
                <span>QR (Other)</span>
                <span className="text-[#8B7B6E] font-normal tabular-nums">
                  ({payments.qrOtherCount})
                </span>
              </span>
              <div className="text-right tabular-nums">
                <span className="font-semibold text-[#2B2119]">
                  {formatAnalyticsMoney(payments.qrOtherRevenue, currency)}
                </span>
                <span className="text-[#8B7B6E] ml-2">
                  {qrOtherPct.toFixed(1)}%
                </span>
              </div>
            </div>
          )}

          <div className="py-2 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-medium text-[#2B2119]">
              <span className="w-2 h-2 bg-[#6B4A35] shrink-0" />
              <span>Cash (Net)</span>
              <span className="text-[#8B7B6E] font-normal tabular-nums">
                ({payments.cashCount})
              </span>
            </span>
            <div className="text-right tabular-nums">
              <span className="font-semibold text-[#2B2119]">
                {formatAnalyticsMoney(payments.cashNetRevenue, currency)}
              </span>
              <span className="text-[#8B7B6E] ml-2">
                {cashPct.toFixed(1)}%
              </span>
            </div>
          </div>

          {payments.unrecordedCount > 0 && (
            <div className="py-2 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-medium text-[#8B7B6E]">
                <span className="w-2 h-2 bg-[#C7BBB0] shrink-0" />
                <span>Unrecorded</span>
                <span className="tabular-nums">({payments.unrecordedCount})</span>
              </span>
              <div className="text-right tabular-nums">
                <span className="font-semibold text-[#2B2119]">
                  {formatAnalyticsMoney(payments.unrecordedRevenue, currency)}
                </span>
                <span className="text-[#8B7B6E] ml-2">
                  {unrecordedPct.toFixed(1)}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Cash Drawer Reconciliation Box */}
        <div className="bg-[#FAF7F3] border border-[#E8E0D7] rounded-[4px] p-3 space-y-1.5 text-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8B7B6E] pb-1 border-b border-[#EAE2D9]">
            Cash Drawer Reconciliation
          </div>
          <div className="flex justify-between pt-0.5 text-[#6B4A35]">
            <span>Cash tendered</span>
            <span className="tabular-nums font-medium text-[#2B2119]">
              {formatAnalyticsMoney(payments.cashTendered, currency)}
            </span>
          </div>
          <div className="flex justify-between text-[#6B4A35]">
            <span>Change returned</span>
            <span className="tabular-nums font-medium text-[#A63A37]">
              −{formatAnalyticsMoney(payments.changeReturned, currency)}
            </span>
          </div>
          <div className="flex justify-between pt-1.5 border-t border-[#E5DDD3] font-semibold text-[#2B2119]">
            <span>Expected drawer balance</span>
            <span className="tabular-nums">
              {formatAnalyticsMoney(payments.cashNetRevenue, currency)}
            </span>
          </div>
          {(payments.pendingCount > 0 || payments.staffCount > 0) && (
            <div className="pt-1.5 border-t border-[#E5DDD3] space-y-1 text-[#8B7B6E]">
              {payments.pendingCount > 0 && (
                <div className="flex justify-between">
                  <span>Pending unpaid ({payments.pendingCount})</span>
                  <span className="tabular-nums font-medium text-[#8F6014]">
                    {formatAnalyticsMoney(payments.pendingRevenue, currency)}
                  </span>
                </div>
              )}
              {payments.staffCount > 0 && (
                <div className="flex justify-between">
                  <span>Staff comps</span>
                  <span className="tabular-nums font-medium text-[#6B4A35]">
                    {payments.staffCount}{" "}
                    {payments.staffCount === 1 ? "order" : "orders"}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
