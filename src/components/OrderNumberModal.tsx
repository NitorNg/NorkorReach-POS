import React from "react";
import { FiArrowLeft } from "react-icons/fi";
import { RxCross2 } from "react-icons/rx";
import type { CartItem, PaymentDetails } from "../types";
import { formatSplitMethodLabel } from "../utils/payment";
import ThermalReceipt from "./ThermalReceipt";

interface OrderNumberModalProps {
  isOpen: boolean;
  mode?: "confirm" | "edit";
  usedNumbers: number[] | Set<number>;
  currentNumber: number | null;
  itemCount: number;
  total: number;
  totalSlots?: number;
  cart?: CartItem[];
  payment?: PaymentDetails | null;
  paymentSummary?: string;
  onBack?: () => void;
  onSelect: (name: number | null) => void;
  onClose: () => void;
}

const RECEIPT_TIME_FMT = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Phnom_Penh",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function renderReceiptPaymentFooter(
  payment: PaymentDetails | null | undefined,
  paymentSummary: string | undefined
) {
  if (!payment && !paymentSummary) return null;

  if (
    payment?.payment_method === "mixed" &&
    payment.payments &&
    payment.payments.length > 0
  ) {
    return (
      <div className="pt-3 border-t border-dashed border-[#D8CEC3] space-y-1.5 text-xs tabular-nums">
        <div className="text-[#8B7B6E] font-medium">Split Payment</div>
        {payment.payments.map((line, idx) => (
          <div
            key={`${line.method}-${idx}`}
            className="flex items-center justify-between text-[#6B4A35]"
          >
            <span>{formatSplitMethodLabel(line.method)}</span>
            <span className="font-semibold text-[#2B2119]">
              {line.amount.toLocaleString()}៛
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="pt-3 border-t border-dashed border-[#D8CEC3] flex items-center justify-between gap-2 text-xs">
      <span className="text-[#8B7B6E]">Payment</span>
      <span className="font-semibold text-[#2B2119] text-right">
        {paymentSummary ?? "Selected"}
      </span>
    </div>
  );
}

export default function OrderNumberModal({
  isOpen,
  mode = "confirm",
  usedNumbers = [],
  currentNumber = null,
  itemCount = 0,
  total = 0,
  totalSlots = 20,
  cart,
  payment = null,
  paymentSummary,
  onBack,
  onSelect,
  onClose,
}: OrderNumberModalProps) {
  const [openedAt] = React.useState(() => RECEIPT_TIME_FMT.format(new Date()));

  if (!isOpen) return null;

  const usedSet =
    usedNumbers instanceof Set ? usedNumbers : new Set(usedNumbers);
  const isEdit = mode === "edit";
  const showReceipt = !isEdit && Array.isArray(cart) && cart.length > 0;

  const slots = Array.from({ length: totalSlots }, (_, i) => i + 1);

  const numberGridContent = (
    <div
      className={
        showReceipt
          ? "p-7 sm:p-9 bg-white flex flex-col justify-between gap-5"
          : "bg-white flex flex-col"
      }
    >
      <div className={showReceipt ? "space-y-5" : ""}>
        <div
          className={
            showReceipt
              ? "pb-3.5 border-b border-[#EFE9E2] flex items-center justify-between gap-3"
              : "px-6 pt-5 pb-4 border-b border-[#F0E9E1] flex items-start justify-between gap-3"
          }
        >
          <div className="flex items-center gap-2.5">
            {!isEdit && onBack && (
              <button
                type="button"
                onClick={onBack}
                className="w-8 h-8 rounded-lg bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer shrink-0"
                aria-label="Back to payment method"
                title="Back to payment"
              >
                <FiArrowLeft size={16} />
              </button>
            )}
            <div>
              <h3
                className={
                  showReceipt
                    ? "text-base font-bold tracking-tight text-[#2B2119]"
                    : "text-lg font-bold tracking-tight text-[#2B2119]"
                }
              >
                {isEdit ? "Change Order Number" : "Assign Order Number"}
              </h3>
              {isEdit && (
                <p className="text-xs text-[#8B7B6E] mt-0.5">
                  Select a new Order Number (1–20) for this order
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Close"
          >
            <RxCross2 size={16} />
          </button>
        </div>

        <div className={showReceipt ? "" : "p-5 bg-[#FAF7F3]"}>
          <div className="grid grid-cols-5 gap-2.5">
            {slots.map((num) => {
              const isCurrent = currentNumber === num;
              const isInUse = usedSet.has(num) && !isCurrent;
              const label = String(num).padStart(2, "0");

              if (isInUse) {
                return (
                  <button
                    key={num}
                    type="button"
                    disabled
                    className="h-14 rounded-lg border border-[#EAE2D9] bg-[#F2ECE5] text-[#B3A598] flex flex-col items-center justify-center cursor-not-allowed"
                  >
                    <span className="text-base font-bold tabular-nums leading-none">
                      {label}
                    </span>
                    <span className="text-[11px] font-medium mt-1 opacity-80">
                      In use
                    </span>
                  </button>
                );
              }

              if (isCurrent) {
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => onSelect(num)}
                    className="h-14 rounded-lg border-2 border-[#B4532A] bg-[#B4532A] text-white flex flex-col items-center justify-center shadow-xs cursor-pointer"
                  >
                    <span className="text-base font-bold tabular-nums leading-none">
                      {label}
                    </span>
                    <span className="text-[11px] font-medium mt-1 opacity-90">
                      Current
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => onSelect(num)}
                  className="h-14 rounded-lg border border-[#DFD5CA] bg-white text-[#2B2119] hover:border-[#2B2119] hover:bg-[#FAF7F3] active:scale-95 transition flex flex-col items-center justify-center cursor-pointer"
                >
                  <span className="text-lg font-bold tabular-nums leading-none">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        className={
          showReceipt
            ? "pt-4 border-t border-[#EFE9E2] flex items-center justify-between text-xs"
            : "px-6 py-3.5 bg-white border-t border-[#F0E9E1] flex items-center justify-between text-xs"
        }
      >
        <div className="flex items-center gap-3.5 text-[#8B7B6E]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-white border border-[#DFD5CA]" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#F2ECE5] border border-[#EAE2D9]" />
            In use
          </span>
        </div>
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="px-3.5 py-2 rounded-lg border border-[#DFD5CA] text-[#6B4A35] font-semibold hover:bg-[#FAF7F3] transition cursor-pointer"
        >
          {isEdit ? "Remove Number" : "Skip Number"}
        </button>
      </div>
    </div>
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1F17]/45 backdrop-blur-[2px] p-4 sm:p-6"
    >
      {showReceipt ? (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[920px] bg-white rounded-xl shadow-2xl border border-[#DFD5CA] overflow-hidden grid grid-cols-1 md:grid-cols-[360px_1fr]"
        >
          <ThermalReceipt
            items={cart}
            itemCount={itemCount}
            total={total}
            subtitle={openedAt}
            footer={renderReceiptPaymentFooter(payment, paymentSummary)}
          />
          {numberGridContent}
        </div>
      ) : (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[540px] bg-white rounded-xl shadow-2xl border border-[#DFD5CA] overflow-hidden"
        >
          {numberGridContent}
        </div>
      )}
    </div>
  );
}
