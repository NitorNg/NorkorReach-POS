import React from "react";
import { FiArrowLeft } from "react-icons/fi";
import { RxCross2 } from "react-icons/rx";

interface OrderNumberModalProps {
  isOpen: boolean;
  mode?: "confirm"| "edit" ;
  usedNumbers: number[] | Set<number>;
  currentNumber: number | null;
  itemCount: number;
  total: number;
  totalSlots?: number;
  paymentSummary?: string;
  onBack?: () => void;
  onSelect:(name: number | null) => void;
  onClose: () => void;
}

export default function OrderNumberModal({
  isOpen,
  mode = "confirm", // "confirm" | "edit"
  usedNumbers = [],
  currentNumber = null,
  itemCount = 0,
  total = 0,
  totalSlots = 20,
  paymentSummary,
  onBack,
  onSelect,
  onClose,
} : OrderNumberModalProps) {
  if (!isOpen) return null;

  const usedSet = usedNumbers instanceof Set ? usedNumbers : new Set(usedNumbers);
  const isEdit = mode === "edit";

  const subtitle = isEdit
    ? "Select a new Order Number (1–20) for this order"
    : `${itemCount} item${itemCount === 1 ? "" : "s"} · ${total.toLocaleString()}៛${
        paymentSummary ? ` · ${paymentSummary}` : ""
      } — tap a number to confirm`;

  const slots = Array.from({ length: totalSlots }, (_, i) => i + 1);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1F17]/45 backdrop-blur-[2px] p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] bg-white rounded-3xl shadow-2xl border border-[#E5DBD0] overflow-hidden"
      >
        <div className="px-6 pt-5 pb-4 border-b border-[#F0E9E1] flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            {!isEdit && onBack && (
              <button
                type="button"
                onClick={onBack}
                className="w-9 h-9 rounded-xl bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer shrink-0 mt-0.5"
                aria-label="Back to payment method"
                title="Back to payment"
              >
                <FiArrowLeft size={18} />
              </button>
            )}
            <div>
              <h3 className="text-lg font-bold tracking-tight text-[#2B2119]">
                {isEdit ? "Change Order Number" : "Assign Order Number"}
              </h3>
              <p className="text-xs text-[#8B7B6E] mt-0.5">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer"
            aria-label="Close"
          >
            <RxCross2 size={18} />
          </button>
        </div>

        <div className="p-5 bg-[#FAF7F3]">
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
                    className="h-16 rounded-2xl border border-[#EAE2D9] bg-[#F2ECE5] text-[#B3A598] flex flex-col items-center justify-center cursor-not-allowed"
                  >
                    <span className="text-lg font-bold tabular-nums leading-none">
                      {label}
                    </span>
                    <span className="text-xs font-medium mt-1 opacity-80">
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
                    className="h-16 rounded-2xl border-2 border-[#B4532A] bg-[#B4532A] text-white flex flex-col items-center justify-center shadow-sm cursor-pointer"
                  >
                    <span className="text-lg font-bold tabular-nums leading-none">
                      {label}
                    </span>
                    <span className="text-xs font-medium mt-1 opacity-90">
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
                  className="h-16 rounded-2xl border border-[#DFD5CA] bg-white text-[#2B2119] hover:border-[#2B2119] hover:bg-[#F5EFE8] active:scale-95 transition flex flex-col items-center justify-center shadow-xs cursor-pointer"
                >
                  <span className="text-xl font-bold tabular-nums leading-none">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-6 py-3.5 bg-white border-t border-[#F0E9E1] flex items-center justify-between text-xs">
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
            className="px-3.5 py-2 rounded-xl border border-[#DFD5CA] text-[#6B4A35] font-semibold hover:bg-[#F8F5F1] transition cursor-pointer"
          >
            {isEdit ? "Remove Number" : "Skip Number"}
          </button>
        </div>
      </div>
    </div>
  );
}
