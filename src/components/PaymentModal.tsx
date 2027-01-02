import React from "react";
import { BsCashCoin, BsQrCodeScan } from "react-icons/bs";
import { FiArrowLeft, FiDelete } from "react-icons/fi";
import { RxCross2 } from "react-icons/rx";
import { useWindowKeyDown } from "../hooks/useBrowser";
import type {
  CashCurrency,
  OrderPaymentLine,
  PaymentDetails,
  PaymentDraft,
  QrBank,
  SplitTenderMethod,
} from "../types";
import {
  applyKeypadDecimal,
  applyKeypadDigit,
  applyKeypadTripleZero,
  buildMixedPaymentDetails,
  formatSplitMethodLabel,
  formatUsdAmount,
  MIXED_KHR_PRESETS,
  MIXED_USD_PRESETS,
  resolveSplitEntryAmount,
  summarizeSplitPayments,
  USD_TO_KHR,
} from "../utils/payment";
import ThermalReceipt, { type ReceiptLineItem } from "./ThermalReceipt";

interface PaymentModalProps {
  mode?: "checkout" | "settle";
  cart: ReceiptLineItem[];
  itemCount: number;
  total: number;
  orderNumber?: number | null;
  customerNote?: string | null;
  initialDraft: PaymentDraft;
  onConfirmPayment: (details: PaymentDetails, savedDraft: PaymentDraft) => void;
  onSubmitStaffOrder: () => void;
  onClose: (savedDraft: PaymentDraft) => void;
}

const RECEIPT_TIME_FMT = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Phnom_Penh",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export default function PaymentModal({
  mode = "checkout",
  cart,
  itemCount,
  total,
  orderNumber = null,
  customerNote = null,
  initialDraft,
  onConfirmPayment,
  onSubmitStaffOrder,
  onClose,
}: PaymentModalProps) {
  const isSettle = mode === "settle";
  const [view, setView] = React.useState<"actions" | "mixed" | "staff_confirm">(
    () => initialDraft.view
  );
  const [currency, setCurrency] = React.useState<CashCurrency>(
    () => initialDraft.currency
  );
  const [rawInput, setRawInput] = React.useState<string>(
    () => initialDraft.rawInput
  );
  const [splitLines, setSplitLines] = React.useState<OrderPaymentLine[]>(
    () => initialDraft.splitLines ?? []
  );
  const [openedAt] = React.useState(() => RECEIPT_TIME_FMT.format(new Date()));

  const splitSummary = summarizeSplitPayments(splitLines, total);
  const entry = resolveSplitEntryAmount(
    rawInput,
    currency,
    splitSummary.remainingKhr
  );

  const remainingUsdLabel = `$${(splitSummary.remainingKhr / USD_TO_KHR).toFixed(2)}`;

  function handleSelectQrBank(bank: QrBank) {
    onConfirmPayment(
      {
        payment_method: "qr",
        qr_bank: bank,
        cash_received: null,
        change_given: null,
        qr_amount: null,
        payments: [],
      },
      { view: "actions", currency, rawInput: "", splitLines: [] }
    );
  }

  function handleSelectExactCash() {
    onConfirmPayment(
      {
        payment_method: "cash",
        qr_bank: null,
        cash_received: total,
        change_given: 0,
        qr_amount: null,
        payments: [],
      },
      { view: "actions", currency, rawInput: "", splitLines: [] }
    );
  }

  function handleSelectPending() {
    onConfirmPayment(
      {
        payment_method: "pending",
        qr_bank: null,
        cash_received: null,
        change_given: null,
        qr_amount: null,
        payments: [],
      },
      { view: "actions", currency, rawInput: "", splitLines: [] }
    );
  }

  function handleApplySplitTender(method: SplitTenderMethod) {
    if (!entry.isValid) return;

    const nextLines: OrderPaymentLine[] = [
      ...splitLines,
      { method, amount: entry.amountKhr },
    ];
    const nextSummary = summarizeSplitPayments(nextLines, total);

    if (nextSummary.isComplete) {
      onConfirmPayment(buildMixedPaymentDetails(nextLines), {
        view: "mixed",
        currency,
        rawInput: "",
        splitLines: nextLines,
      });
      return;
    }

    setSplitLines(nextLines);
    setRawInput("");
  }

  function handleRemoveSplitLine(indexToRemove: number) {
    setSplitLines((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  }

  function handleClose() {
    onClose({
      view: view === "mixed" ? "mixed" : "actions",
      currency,
      rawInput,
      splitLines,
    });
  }

  function handleSwitchCurrency(nextCurrency: CashCurrency) {
    if (nextCurrency === currency) return;
    setCurrency(nextCurrency);
    setRawInput("");
  }

  function appendDigit(digit: string) {
    setRawInput((prev) => applyKeypadDigit(prev, digit, currency, total));
  }

  function appendTripleZero() {
    setRawInput((prev) => applyKeypadTripleZero(prev, currency));
  }

  function appendDecimal() {
    setRawInput((prev) => applyKeypadDecimal(prev, currency));
  }

  function handleBackspace() {
    setRawInput((prev) => prev.slice(0, -1));
  }

  function handleClearInput() {
    setRawInput("");
  }

  useWindowKeyDown((e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === "Escape") {
      e.preventDefault();
      if (view === "mixed" || view === "staff_confirm") {
        setView("actions");
      } else {
        handleClose();
      }
      return;
    }

    if (view !== "mixed") return;

    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      appendDigit(e.key);
    } else if (e.key === "." && currency === "USD") {
      e.preventDefault();
      appendDecimal();
    } else if (e.key === "Backspace") {
      e.preventDefault();
      handleBackspace();
    } else if (e.key === "Delete" || e.key.toLowerCase() === "c") {
      e.preventDefault();
      handleClearInput();
    }
  });

  const receiptSubtitle = isSettle
    ? `${
        orderNumber != null
          ? `Order #${String(orderNumber).padStart(2, "0")}`
          : "Pending Order"
      }${customerNote ? ` (${customerNote})` : ""}`
    : openedAt;

  const buttonAmountLabel = entry.isValid
    ? `${entry.amountKhr.toLocaleString()}៛`
    : "";

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1F17]/45 backdrop-blur-[2px] p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[920px] bg-white rounded-xl shadow-2xl border border-[#DFD5CA] overflow-hidden grid grid-cols-1 md:grid-cols-[360px_1fr]"
      >
        {/* Left: Thermal Cafe Receipt */}
        <ThermalReceipt
          items={cart}
          itemCount={itemCount}
          total={total}
          subtitle={receiptSubtitle}
          subtitleHighlight={isSettle}
          footer={
            view === "mixed" ? (
              <div className="pt-3 border-t border-dashed border-[#D8CEC3] space-y-2 text-xs tabular-nums">
                {splitLines.length > 0 && (
                  <div className="space-y-1.5">
                    {splitLines.map((line, idx) => (
                      <div
                        key={`${line.method}-${idx}`}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="text-[#6B4A35] font-medium">
                          {formatSplitMethodLabel(line.method)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-[#2B2119]">
                            {line.amount.toLocaleString()}៛
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSplitLine(idx)}
                            aria-label={`Remove ${formatSplitMethodLabel(line.method)} payment`}
                            className="w-4 h-4 rounded text-[#8B7B6E] hover:text-[#B8413E] hover:bg-[#F2ECE5] flex items-center justify-center transition cursor-pointer"
                          >
                            <RxCross2 size={11} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div
                  className={`flex items-center justify-between font-semibold ${
                    splitLines.length > 0
                      ? "pt-1.5 border-t border-dashed border-[#E5DDD3]"
                      : ""
                  } text-[#B4532A]`}
                >
                  <span>Remaining</span>
                  <span>
                    {splitSummary.remainingKhr.toLocaleString()}៛ (
                    {remainingUsdLabel})
                  </span>
                </div>
              </div>
            ) : view === "staff_confirm" ? (
              <div className="pt-3 border-t border-dashed border-[#D8CEC3] flex items-center justify-between text-xs text-[#6B4A35]">
                <span>Method</span>
                <span className="font-semibold text-[#2B2119]">Staff (0៛)</span>
              </div>
            ) : (
              <div className="pt-3 border-t border-dashed border-[#D8CEC3] flex items-center justify-between text-xs text-[#8B7B6E]">
                <span>Status</span>
                <span className="font-semibold text-[#6B4A35]">
                  Awaiting payment
                </span>
              </div>
            )
          }
        />

        {/* Right: Direct Actions or Multi-Tender Mixed Split */}
        {view === "actions" ? (
          <div className="p-7 sm:p-9 bg-white flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3.5 border-b border-[#EFE9E2]">
                <h3 className="text-base font-bold tracking-tight text-[#2B2119]">
                  Select Payment
                </h3>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-8 h-8 rounded-lg bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer"
                  aria-label="Close"
                >
                  <RxCross2 size={16} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                {/* ABA */}
                <button
                  type="button"
                  onClick={() => handleSelectQrBank("aba")}
                  className="rounded-lg border border-[#DFD5CA] hover:border-[#005E7C] hover:bg-[#F7FBFD] bg-white p-3.5 text-left transition active:scale-[0.98] cursor-pointer flex flex-col gap-2.5"
                >
                  <img
                    src="/aba-logo.jpg"
                    alt="ABA Bank"
                    className="aspect-[16/7] w-full rounded-md object-cover object-center border border-[#005E7C]/15"
                  />
                  <div className="px-0.5 text-sm font-bold text-[#2B2119]">
                    ABA
                  </div>
                </button>

                {/* ACLEDA */}
                <button
                  type="button"
                  onClick={() => handleSelectQrBank("acleda")}
                  className="rounded-lg border border-[#DFD5CA] hover:border-[#193B68] hover:bg-[#F7F9FD] bg-white p-3.5 text-left transition active:scale-[0.98] cursor-pointer flex flex-col gap-2.5"
                >
                  <img
                    src="/acleda-logo.jpg"
                    alt="ACLEDA Bank"
                    className="aspect-[16/7] w-full rounded-md object-cover object-center border border-[#193B68]/15"
                  />
                  <div className="px-0.5 text-sm font-bold text-[#2B2119]">
                    ACLEDA
                  </div>
                </button>

                {/* Cash (Exact by default, full 16/7 banner matching ABA & ACLEDA) */}
                <button
                  type="button"
                  onClick={handleSelectExactCash}
                  className="rounded-lg border border-[#DFD5CA] hover:border-[#6B4A35] hover:bg-[#FCFBF9] bg-white p-3.5 text-left transition active:scale-[0.98] cursor-pointer flex flex-col gap-2.5"
                >
                  <div className="aspect-[16/7] w-full rounded-md bg-[#F3EBE3] border border-[#E2D4C5] text-[#6B4A35] flex items-center justify-center">
                    <BsCashCoin size={42} />
                  </div>
                  <div className="px-0.5 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-bold text-[#2B2119]">
                      Cash
                    </span>
                    <span className="text-xs text-[#8B7B6E] tabular-nums">
                      {total.toLocaleString()}៛
                    </span>
                  </div>
                </button>

                {/* Mixed (Diagonal slash: Cash left half + standard QR right half) */}
                <button
                  type="button"
                  onClick={() => setView("mixed")}
                  className="rounded-lg border border-[#DFD5CA] hover:border-[#B4532A] hover:bg-[#FDF9F6] bg-white p-3.5 text-left transition active:scale-[0.98] cursor-pointer flex flex-col gap-2.5"
                >
                  <div className="aspect-[16/7] w-full rounded-md relative overflow-hidden border border-[#DFD5CA]">
                    <div
                      className="absolute inset-0 bg-[#F3EBE3] text-[#6B4A35] flex items-center"
                      style={{
                        clipPath: "polygon(0 0, 62% 0, 38% 100%, 0 100%)",
                      }}
                    >
                      <div className="w-1/2 flex items-center justify-center">
                        <BsCashCoin size={32} />
                      </div>
                    </div>
                    <div
                      className="absolute inset-0 bg-[#2B2119] text-white flex items-center justify-end"
                      style={{
                        clipPath: "polygon(62% 0, 100% 0, 100% 100%, 38% 100%)",
                      }}
                    >
                      <div className="w-1/2 flex items-center justify-center">
                        <BsQrCodeScan size={28} />
                      </div>
                    </div>
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      aria-hidden="true"
                    >
                      <line
                        x1="62"
                        y1="0"
                        x2="38"
                        y2="100"
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                      />
                    </svg>
                  </div>
                  <div className="px-0.5 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-bold text-[#2B2119]">
                      Mixed
                    </span>
                    <span className="text-xs text-[#8B7B6E]">Split bill</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Secondary Row */}
            {isSettle ? (
              <div className="pt-4 border-t border-[#EFE9E2] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setView("staff_confirm")}
                  className="h-10 px-4 rounded-lg border border-[#DFD5CA] bg-[#FAF7F3] hover:border-[#6B4A35] hover:bg-[#F2ECE5] text-xs font-semibold text-[#6B4A35] transition cursor-pointer"
                >
                  Staff (0៛)
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="h-10 px-4 rounded-lg border border-[#DFD5CA] text-xs font-semibold text-[#8B7B6E] hover:text-[#2B2119] transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="pt-4 border-t border-[#EFE9E2] grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={handleSelectPending}
                  className="h-11 px-3.5 rounded-lg border border-[#DFD5CA] bg-[#FAF7F3] hover:border-[#B4532A] hover:bg-[#FDF8F2] text-sm font-semibold text-[#2B2119] flex items-center justify-between transition active:scale-[0.99] cursor-pointer"
                >
                  <span>Pending Order</span>
                  <span className="text-[#8B7B6E] text-xs">→</span>
                </button>

                <button
                  type="button"
                  onClick={() => setView("staff_confirm")}
                  className="h-11 px-3.5 rounded-lg border border-[#DFD5CA] bg-[#FAF7F3] hover:border-[#6B4A35] hover:bg-[#F2ECE5] text-sm font-semibold text-[#2B2119] flex items-center justify-between transition active:scale-[0.99] cursor-pointer"
                >
                  <span>Staff</span>
                  <span className="text-xs text-[#8B7B6E] tabular-nums">
                    (0៛)
                  </span>
                </button>
              </div>
            )}
          </div>
        ) : view === "staff_confirm" ? (
          <div className="p-7 sm:p-9 bg-white flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3.5 border-b border-[#EFE9E2]">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setView("actions")}
                    className="w-8 h-8 rounded-lg bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer"
                    aria-label="Back to payment methods"
                  >
                    <FiArrowLeft size={16} />
                  </button>
                  <h3 className="text-base font-bold tracking-tight text-[#2B2119]">
                    Confirm Staff Order
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-8 h-8 rounded-lg bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer"
                  aria-label="Close"
                >
                  <RxCross2 size={16} />
                </button>
              </div>

              <div className="rounded-lg border border-[#DFD5CA] bg-[#FAF7F3] p-5 space-y-2.5">
                <div className="text-sm font-semibold text-[#2B2119]">
                  {isSettle
                    ? `Convert ${
                        orderNumber != null
                          ? `Order #${String(orderNumber).padStart(2, "0")}`
                          : "this pending order"
                      } to Staff (0៛)?`
                    : `Submit ${itemCount} ${itemCount === 1 ? "item" : "items"} as a Staff order (0៛)?`}
                </div>
                <p className="text-xs text-[#8B7B6E] leading-relaxed">
                  {isSettle
                    ? "The order total will be updated to 0៛ and marked as Staff."
                    : "This logs the order immediately at 0៛ without assigning an Order #."}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFE9E2] grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setView("actions")}
                className="h-11 rounded-lg border border-[#DFD5CA] bg-white hover:bg-[#FAF7F3] text-sm font-semibold text-[#6B4A35] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onSubmitStaffOrder}
                className="h-11 rounded-lg bg-[#6B4A35] hover:bg-[#583B29] active:scale-[0.99] text-white text-sm font-semibold transition cursor-pointer"
              >
                Confirm Staff (0៛)
              </button>
            </div>
          </div>
        ) : (
          <div className="p-7 sm:p-9 bg-white flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              {/* Mixed Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#EFE9E2]">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setView("actions")}
                    className="w-8 h-8 rounded-lg bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer"
                    aria-label="Back to payment methods"
                  >
                    <FiArrowLeft size={16} />
                  </button>
                  <h3 className="text-base font-bold tracking-tight text-[#2B2119]">
                    Split Bill
                  </h3>
                </div>

                <div className="inline-flex rounded-lg border border-[#DFD5CA] bg-[#FAF7F3] p-0.5 text-xs">
                  {(
                    [
                      { id: "KHR", label: "៛ Riel" },
                      { id: "USD", label: "$ USD" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSwitchCurrency(opt.id)}
                      className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                        currency === opt.id
                          ? "bg-[#6B4A35] text-white"
                          : "text-[#6E5F53] hover:text-[#2B2119]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Running Balance + Partial Amount Entry */}
              <div className="rounded-lg border border-[#DFD5CA] bg-[#FAF7F3] p-3.5 space-y-2.5">
                <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-[#E8E0D7] text-xs tabular-nums">
                  <span className="text-[#8B7B6E] font-medium">Remaining</span>
                  <span className="text-sm font-bold text-[#B4532A]">
                    {splitSummary.remainingKhr.toLocaleString()}៛{" "}
                    <span className="font-normal text-[#8B7B6E]">
                      ({remainingUsdLabel})
                    </span>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs text-[#8B7B6E]">
                      {rawInput === ""
                        ? "Next payment (leave blank for all remaining)"
                        : "Partial payment amount"}
                    </div>
                    <div className="flex items-baseline gap-2 mt-0.5 tabular-nums">
                      {rawInput === "" ? (
                        <span className="text-xl font-bold text-[#8B7B6E]">
                          {splitSummary.remainingKhr.toLocaleString()}៛
                        </span>
                      ) : (
                        <>
                          <span
                            className={`text-2xl font-bold leading-tight ${
                              entry.exceedsRemaining
                                ? "text-[#B8413E]"
                                : "text-[#2B2119]"
                            }`}
                          >
                            {currency === "KHR"
                              ? `${entry.amountKhr.toLocaleString()}៛`
                              : formatUsdAmount(rawInput)}
                          </span>
                          {currency === "USD" && (
                            <span className="text-xs font-medium text-[#6B4A35]">
                              = {entry.amountKhr.toLocaleString()}៛
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    {entry.exceedsRemaining && (
                      <div className="text-xs font-medium text-[#B8413E] mt-0.5">
                        Exceeds remaining balance (
                        {splitSummary.remainingKhr.toLocaleString()}៛)
                      </div>
                    )}
                  </div>

                  {rawInput !== "" && (
                    <button
                      type="button"
                      onClick={handleClearInput}
                      className="px-2.5 py-1 rounded-md border border-[#DFD5CA] bg-white text-xs font-semibold text-[#6B4A35] hover:bg-[#F2ECE5] transition cursor-pointer shrink-0"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Amount Presets */}
              <div className="grid grid-cols-4 gap-2">
                {currency === "KHR"
                  ? MIXED_KHR_PRESETS.map((amount) => {
                      const tooLarge = amount > splitSummary.remainingKhr;
                      return (
                        <button
                          key={amount}
                          type="button"
                          disabled={tooLarge}
                          onClick={() => setRawInput(String(amount))}
                          className="h-9 rounded-lg border border-[#DFD5CA] bg-white hover:border-[#6B4A35] hover:bg-[#FAF7F3] disabled:opacity-35 disabled:cursor-not-allowed active:scale-95 text-xs font-semibold text-[#2B2119] tabular-nums transition cursor-pointer"
                        >
                          {amount.toLocaleString()}៛
                        </button>
                      );
                    })
                  : MIXED_USD_PRESETS.map((amount) => {
                      const tooLarge =
                        amount * USD_TO_KHR > splitSummary.remainingKhr;
                      return (
                        <button
                          key={amount}
                          type="button"
                          disabled={tooLarge}
                          onClick={() => setRawInput(String(amount))}
                          className="h-9 rounded-lg border border-[#DFD5CA] bg-white hover:border-[#6B4A35] hover:bg-[#FAF7F3] disabled:opacity-35 disabled:cursor-not-allowed active:scale-95 text-xs font-semibold text-[#2B2119] tabular-nums transition cursor-pointer"
                        >
                          ${amount}
                        </button>
                      );
                    })}
              </div>

              {/* Clean Tactile Keypad */}
              <div className="grid grid-cols-3 gap-2">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => appendDigit(digit)}
                    className="h-11 rounded-lg border border-[#DFD5CA] bg-white text-[#2B2119] hover:border-[#6B4A35] hover:bg-[#FAF7F3] active:scale-95 text-base font-bold tabular-nums transition cursor-pointer"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => appendDigit("0")}
                  className="h-11 rounded-lg border border-[#DFD5CA] bg-white text-[#2B2119] hover:border-[#6B4A35] hover:bg-[#FAF7F3] active:scale-95 text-base font-bold tabular-nums transition cursor-pointer"
                >
                  0
                </button>
                {currency === "KHR" ? (
                  <button
                    type="button"
                    onClick={appendTripleZero}
                    className="h-11 rounded-lg border border-[#DFD5CA] bg-white text-[#6B4A35] hover:border-[#6B4A35] hover:bg-[#FAF7F3] active:scale-95 text-sm font-bold tabular-nums transition cursor-pointer"
                  >
                    000
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={appendDecimal}
                    className="h-11 rounded-lg border border-[#DFD5CA] bg-white text-[#6B4A35] hover:border-[#6B4A35] hover:bg-[#FAF7F3] active:scale-95 text-lg font-bold transition cursor-pointer"
                  >
                    .
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleBackspace}
                  aria-label="Backspace"
                  className="h-11 rounded-lg border border-[#DFD5CA] bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] active:scale-95 flex items-center justify-center transition cursor-pointer"
                >
                  <FiDelete size={18} />
                </button>
              </div>
            </div>

            {/* 3 Tender Buttons: Cash | ABA | ACLEDA */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EFE9E2]">
              <button
                type="button"
                disabled={!entry.isValid}
                onClick={() => handleApplySplitTender("cash")}
                className="h-12 rounded-lg bg-[#6B4A35] hover:bg-[#583B29] disabled:opacity-35 disabled:cursor-not-allowed active:scale-[0.99] text-white flex flex-col items-center justify-center leading-tight transition cursor-pointer"
              >
                <span className="text-xs font-bold">Cash</span>
                {buttonAmountLabel && (
                  <span className="text-[11px] opacity-85 tabular-nums mt-0.5">
                    {buttonAmountLabel}
                  </span>
                )}
              </button>

              <button
                type="button"
                disabled={!entry.isValid}
                onClick={() => handleApplySplitTender("aba")}
                className="h-12 rounded-lg bg-[#005E7C] hover:bg-[#004C65] disabled:opacity-35 disabled:cursor-not-allowed active:scale-[0.99] text-white flex flex-col items-center justify-center leading-tight transition cursor-pointer"
              >
                <span className="text-xs font-bold">ABA</span>
                {buttonAmountLabel && (
                  <span className="text-[11px] opacity-85 tabular-nums mt-0.5">
                    {buttonAmountLabel}
                  </span>
                )}
              </button>

              <button
                type="button"
                disabled={!entry.isValid}
                onClick={() => handleApplySplitTender("acleda")}
                className="h-12 rounded-lg bg-[#193B68] hover:bg-[#132E52] disabled:opacity-35 disabled:cursor-not-allowed active:scale-[0.99] text-white flex flex-col items-center justify-center leading-tight transition cursor-pointer"
              >
                <span className="text-xs font-bold">ACLEDA</span>
                {buttonAmountLabel && (
                  <span className="text-[11px] opacity-85 tabular-nums mt-0.5">
                    {buttonAmountLabel}
                  </span>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
