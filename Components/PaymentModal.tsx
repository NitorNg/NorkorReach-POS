import React from "react";
import { BsCashCoin, BsQrCodeScan } from "react-icons/bs";
import { FiArrowLeft, FiDelete } from "react-icons/fi";
import { RxCross2 } from "react-icons/rx";
import type {
  CashCurrency,
  PaymentDetails,
  PaymentDraft,
  QrBank,
} from "../src/types";

const USD_TO_KHR = 4000;
const KHR_PRESETS = [5000, 10000, 20000, 50000, 100000] as const;
const USD_PRESETS = [1, 2, 5, 10, 20, 50] as const;
const MAX_KHR_DIGITS = 9;
const MAX_USD_INT_DIGITS = 4;

interface PaymentModalProps {
  itemCount: number;
  total: number;
  initialDraft: PaymentDraft;
  onConfirmPayment: (details: PaymentDetails, savedDraft: PaymentDraft) => void;
  onClose: (savedDraft: PaymentDraft) => void;
}

function formatUsdAmount(raw: string): string {
  if (raw === "") return "$0";
  const [intPart, decPart] = raw.split(".");
  const formattedInt = Number(intPart || "0").toLocaleString();
  return decPart !== undefined ? `$${formattedInt}.${decPart}` : `$${formattedInt}`;
}

function formatChangeUsdHint(changeKhr: number): string | null {
  if (changeKhr < USD_TO_KHR) return null;
  const usdPart = Math.floor(changeKhr / USD_TO_KHR);
  const khrRemainder = changeKhr % USD_TO_KHR;
  return khrRemainder === 0
    ? `($${usdPart})`
    : `($${usdPart} + ${khrRemainder.toLocaleString()}៛)`;
}

function getExactUsdString(totalKhr: number): string {
  if (totalKhr <= 0) return "0";
  const exactUsd = totalKhr / USD_TO_KHR;
  if (Math.abs(exactUsd * 100 - Math.round(exactUsd * 100)) < 1e-6) {
    return Number.isInteger(exactUsd)
      ? String(exactUsd)
      : exactUsd.toFixed(2).replace(/0$/, "");
  }
  return String(Math.ceil(exactUsd));
}

export default function PaymentModal({
  itemCount,
  total,
  initialDraft,
  onConfirmPayment,
  onClose,
}: PaymentModalProps) {
  const [view, setView] = React.useState<"select" | "qr" | "cash">(
    () => initialDraft.view
  );
  const [currency, setCurrency] = React.useState<CashCurrency>(
    () => initialDraft.currency
  );
  const [rawInput, setRawInput] = React.useState<string>(
    () => initialDraft.rawInput
  );
  const lastMethod = initialDraft.lastMethod;
  const lastQrBank = initialDraft.lastQrBank;

  const parsedValue = rawInput === "" ? 0 : Number(rawInput);
  const validValue =
    Number.isFinite(parsedValue) && parsedValue >= 0 ? parsedValue : 0;
  const hasInput = rawInput !== "" || total === 0;
  const cashReceivedKhr =
    currency === "KHR"
      ? Math.round(validValue)
      : Math.round(validValue * USD_TO_KHR);
  const isSufficient = hasInput && cashReceivedKhr >= total;
  const changeKhr = isSufficient ? cashReceivedKhr - total : 0;
  const shortByKhr = hasInput && cashReceivedKhr < total ? total - cashReceivedKhr : 0;
  const changeUsdHint = isSufficient ? formatChangeUsdHint(changeKhr) : null;

  const handleSelectQrBank = React.useCallback(
    (bank: QrBank) => {
      onConfirmPayment(
        {
          payment_method: "qr",
          qr_bank: bank,
          cash_received: null,
          change_given: null,
        },
        {
          view: "qr",
          currency,
          rawInput,
          lastMethod: "qr",
          lastQrBank: bank,
        }
      );
    },
    [onConfirmPayment, currency, rawInput]
  );

  const handleConfirmCash = React.useCallback(() => {
    if (!isSufficient) return;
    onConfirmPayment(
      {
        payment_method: "cash",
        qr_bank: null,
        cash_received: cashReceivedKhr,
        change_given: changeKhr,
      },
      {
        view: "cash",
        currency,
        rawInput,
        lastMethod: "cash",
        lastQrBank,
      }
    );
  }, [
    isSufficient,
    onConfirmPayment,
    cashReceivedKhr,
    changeKhr,
    currency,
    rawInput,
    lastQrBank,
  ]);

  const handleClose = React.useCallback(() => {
    onClose({
      view,
      currency,
      rawInput,
      lastMethod,
      lastQrBank,
    });
  }, [onClose, view, currency, rawInput, lastMethod, lastQrBank]);

  const handleSwitchCurrency = React.useCallback(
    (nextCurrency: CashCurrency) => {
      if (nextCurrency === currency) return;
      setCurrency(nextCurrency);
      setRawInput("");
    },
    [currency]
  );

  const appendDigit = React.useCallback(
    (digit: string) => {
      setRawInput((prev) => {
        if (currency === "KHR") {
          if (prev === "" || prev === "0") {
            if (digit === "0") return total === 0 ? "0" : "";
            return digit;
          }
          if (prev.length >= MAX_KHR_DIGITS) return prev;
          return prev + digit;
        }

        // USD mode
        if (prev.includes(".")) {
          const [, decPart = ""] = prev.split(".");
          if (decPart.length >= 2) return prev;
          return prev + digit;
        }
        if (prev === "0") {
          return digit === "0" ? "0" : digit;
        }
        if (prev.length >= MAX_USD_INT_DIGITS) return prev;
        return prev + digit;
      });
    },
    [currency, total]
  );

  const appendTripleZero = React.useCallback(() => {
    if (currency !== "KHR") return;
    setRawInput((prev) => {
      if (prev === "" || prev === "0") return prev;
      if (prev.length + 3 > MAX_KHR_DIGITS) return prev;
      return prev + "000";
    });
  }, [currency]);

  const appendDecimal = React.useCallback(() => {
    if (currency !== "USD") return;
    setRawInput((prev) => {
      if (prev.includes(".")) return prev;
      return prev === "" ? "0." : prev + ".";
    });
  }, [currency]);

  const handleBackspace = React.useCallback(() => {
    setRawInput((prev) => prev.slice(0, -1));
  }, []);

  const handleClearInput = React.useCallback(() => {
    setRawInput("");
  }, []);

  const handleExactPreset = React.useCallback(() => {
    if (currency === "KHR") {
      setRawInput(String(total));
    } else {
      setRawInput(getExactUsdString(total));
    }
  }, [currency, total]);

  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }

      if (view !== "cash") return;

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
      } else if (e.key === "Enter" && isSufficient) {
        e.preventDefault();
        handleConfirmCash();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    view,
    currency,
    isSufficient,
    handleClose,
    appendDigit,
    appendDecimal,
    handleBackspace,
    handleClearInput,
    handleConfirmCash,
  ]);

  const totalUsdLabel = `$${(total / USD_TO_KHR).toFixed(2)}`;
  const itemSummary = `${itemCount} item${itemCount === 1 ? "" : "s"} · ${total.toLocaleString()}៛ (${totalUsdLabel})`;

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1F17]/45 backdrop-blur-[2px] p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] bg-white rounded-3xl shadow-2xl border border-[#E5DBD0] overflow-hidden"
      >
        {view === "select" ? (
          <>
            {/* Header — Select Method */}
            <div className="px-6 pt-5 pb-4 border-b border-[#F0E9E1] flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold tracking-tight text-[#2B2119]">
                  Payment Method
                </h3>
                <p className="text-xs text-[#8B7B6E] mt-0.5 tabular-nums">
                  {itemSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-9 h-9 rounded-xl bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer"
                aria-label="Close"
              >
                <RxCross2 size={18} />
              </button>
            </div>

            {/* Body — QR vs Cash Cards */}
            <div className="p-6 bg-[#FAF7F3] space-y-5">
              <div className="rounded-2xl bg-white border border-[#E8E0D7] px-5 py-4 flex items-baseline justify-between">
                <span className="text-sm font-medium text-[#8B7B6E]">
                  Total Due
                </span>
                <div className="text-right tabular-nums">
                  <div className="text-2xl font-bold text-[#2B2119]">
                    {total.toLocaleString()}៛
                  </div>
                  <div className="text-xs text-[#8B7B6E]">{totalUsdLabel}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setView("qr")}
                  className={`relative rounded-2xl border p-6 bg-white text-left transition active:scale-[0.98] cursor-pointer flex flex-col items-start gap-4 shadow-xs ${
                    lastMethod === "qr"
                      ? "border-[#6B4A35] ring-2 ring-[#6B4A35]/15"
                      : "border-[#DFD5CA] hover:border-[#6B4A35] hover:bg-[#FCFBF9]"
                  }`}
                >
                  {lastMethod === "qr" && (
                    <span className="absolute top-3.5 right-3.5 px-2 py-0.5 rounded-full bg-[#F3EBE3] text-[#6B4A35] text-[11px] font-semibold">
                      Selected
                    </span>
                  )}
                  <div className="w-12 h-12 rounded-2xl bg-[#F2ECE5] text-[#6B4A35] flex items-center justify-center">
                    <BsQrCodeScan size={24} />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#2B2119]">QR</div>
                    <div className="text-xs text-[#8B7B6E] mt-0.5">
                      ABA or ACLEDA
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setView("cash")}
                  className={`relative rounded-2xl border p-6 bg-white text-left transition active:scale-[0.98] cursor-pointer flex flex-col items-start gap-4 shadow-xs ${
                    lastMethod === "cash"
                      ? "border-[#6B4A35] ring-2 ring-[#6B4A35]/15"
                      : "border-[#DFD5CA] hover:border-[#6B4A35] hover:bg-[#FCFBF9]"
                  }`}
                >
                  {lastMethod === "cash" && (
                    <span className="absolute top-3.5 right-3.5 px-2 py-0.5 rounded-full bg-[#F3EBE3] text-[#6B4A35] text-[11px] font-semibold">
                      Selected
                    </span>
                  )}
                  <div className="w-12 h-12 rounded-2xl bg-[#F3EBE3] text-[#B4532A] flex items-center justify-center">
                    <BsCashCoin size={26} />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#2B2119]">Cash</div>
                    <div className="text-xs text-[#8B7B6E] mt-0.5">
                      Enter tendered amount
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </>
        ) : view === "qr" ? (
          <>
            {/* Header — Select QR Bank */}
            <div className="px-6 pt-4 pb-3.5 border-b border-[#F0E9E1] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setView("select")}
                  className="w-9 h-9 rounded-xl bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer shrink-0"
                  aria-label="Back to payment methods"
                >
                  <FiArrowLeft size={18} />
                </button>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold tracking-tight text-[#2B2119]">
                    Select QR Bank
                  </h3>
                  <p className="text-xs text-[#8B7B6E] tabular-nums truncate">
                    {itemSummary} — tap bank to continue
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setView("cash")}
                  className="h-9 px-3 rounded-xl border border-[#DFD5CA] text-xs font-semibold text-[#6B4A35] hover:bg-[#F8F5F1] transition cursor-pointer"
                >
                  Use Cash
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-9 h-9 rounded-xl bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer"
                  aria-label="Close"
                >
                  <RxCross2 size={18} />
                </button>
              </div>
            </div>

            {/* Body — ABA vs ACLEDA Cards */}
            <div className="p-6 bg-[#FAF7F3] space-y-5">
              <div className="rounded-2xl bg-white border border-[#E8E0D7] px-5 py-4 flex items-baseline justify-between">
                <span className="text-sm font-medium text-[#8B7B6E]">
                  Total Due
                </span>
                <div className="text-right tabular-nums">
                  <div className="text-2xl font-bold text-[#2B2119]">
                    {total.toLocaleString()}៛
                  </div>
                  <div className="text-xs text-[#8B7B6E]">{totalUsdLabel}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleSelectQrBank("aba")}
                  className={`relative rounded-2xl border p-4 bg-white text-left transition active:scale-[0.98] cursor-pointer flex flex-col gap-3.5 shadow-xs ${
                    lastMethod === "qr" && lastQrBank === "aba"
                      ? "border-[#005E7C] ring-2 ring-[#005E7C]/20"
                      : "border-[#DFD5CA] hover:border-[#005E7C] hover:bg-[#FCFBF9]"
                  }`}
                >
                  {lastMethod === "qr" && lastQrBank === "aba" && (
                    <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-white/95 text-[#005E7C] border border-[#B8DCE7] text-[11px] font-semibold shadow-2xs">
                      Selected
                    </span>
                  )}
                  <img
                    src="/aba-logo.jpg"
                    alt="ABA Bank"
                    className="aspect-[16/7] w-full rounded-xl object-cover object-center border border-[#005E7C]/15"
                  />
                  <div>
                    <div className="text-base font-bold text-[#2B2119]">
                      ABA QR
                    </div>
                    <div className="text-xs text-[#8B7B6E] mt-0.5">
                      ABA Bank KHQR
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectQrBank("acleda")}
                  className={`relative rounded-2xl border p-4 bg-white text-left transition active:scale-[0.98] cursor-pointer flex flex-col gap-3.5 shadow-xs ${
                    lastMethod === "qr" && lastQrBank === "acleda"
                      ? "border-[#193B68] ring-2 ring-[#193B68]/20"
                      : "border-[#DFD5CA] hover:border-[#193B68] hover:bg-[#FCFBF9]"
                  }`}
                >
                  {lastMethod === "qr" && lastQrBank === "acleda" && (
                    <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-white/95 text-[#193B68] border border-[#C2D1E5] text-[11px] font-semibold shadow-2xs">
                      Selected
                    </span>
                  )}
                  <img
                    src="/acleda-logo.jpg"
                    alt="ACLEDA Bank"
                    className="aspect-[16/7] w-full rounded-xl object-cover object-center border border-[#193B68]/15"
                  />
                  <div>
                    <div className="text-base font-bold text-[#2B2119]">
                      ACLEDA QR
                    </div>
                    <div className="text-xs text-[#8B7B6E] mt-0.5">
                      ACLEDA Bank KHQR
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Header — Cash Calculator */}
            <div className="px-6 pt-4 pb-3.5 border-b border-[#F0E9E1] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setView("select")}
                  className="w-9 h-9 rounded-xl bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer shrink-0"
                  aria-label="Back to payment methods"
                >
                  <FiArrowLeft size={18} />
                </button>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold tracking-tight text-[#2B2119]">
                    Cash Payment
                  </h3>
                  <p className="text-xs text-[#8B7B6E] tabular-nums truncate">
                    Total due: {total.toLocaleString()}៛ ({totalUsdLabel})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setView("qr")}
                  className="h-9 px-3 rounded-xl border border-[#DFD5CA] text-xs font-semibold text-[#6B4A35] hover:bg-[#F8F5F1] transition cursor-pointer"
                >
                  Use QR
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-9 h-9 rounded-xl bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] flex items-center justify-center transition cursor-pointer"
                  aria-label="Close"
                >
                  <RxCross2 size={18} />
                </button>
              </div>
            </div>

            {/* Body — Cash Input & Numpad */}
            <div className="p-5 bg-[#FAF7F3] space-y-3.5">
              {/* Currency Toggle & Exchange Rate */}
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex p-1 rounded-xl bg-[#ECE5DC]">
                  {(
                    [
                      { id: "KHR", label: "៛ Riel" },
                      { id: "USD", label: "$ USD" },
                    ] as const
                  ).map((opt) => {
                    const active = currency === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSwitchCurrency(opt.id)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-[#6B4A35] text-white shadow-xs"
                            : "text-[#6E5F53] hover:text-[#2B2119]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {currency === "USD" && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#F2ECE5] text-[#6B4A35] text-xs font-medium tabular-nums">
                    $1 = 4,000៛
                  </span>
                )}
              </div>

              {/* Tendered Display Box */}
              <div className="rounded-2xl bg-white border border-[#DFD5CA] px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[#8B7B6E]">
                    Cash Received
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5 tabular-nums">
                    <span
                      className={`text-2xl font-bold leading-tight ${
                        rawInput === "" ? "text-[#B3A598]" : "text-[#2B2119]"
                      }`}
                    >
                      {currency === "KHR"
                        ? `${(rawInput === "" ? 0 : validValue).toLocaleString()}៛`
                        : formatUsdAmount(rawInput)}
                    </span>
                    {currency === "USD" && rawInput !== "" && (
                      <span className="text-sm font-medium text-[#6B4A35]">
                        = {cashReceivedKhr.toLocaleString()}៛
                      </span>
                    )}
                  </div>
                </div>
                {rawInput !== "" && (
                  <button
                    type="button"
                    onClick={handleClearInput}
                    className="px-3 py-1.5 rounded-xl bg-[#F2ECE5] text-xs font-semibold text-[#6B4A35] hover:bg-[#E5DBD0] transition cursor-pointer shrink-0"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Quick Denomination Presets */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExactPreset}
                  className="px-3 py-2 rounded-xl border border-[#CBBBA9] bg-[#F3EBE3] text-[#6B4A35] hover:bg-[#E9DDD0] active:scale-95 text-xs font-semibold transition cursor-pointer tabular-nums"
                >
                  Exact
                </button>
                {currency === "KHR"
                  ? KHR_PRESETS.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => setRawInput(String(amount))}
                        className="px-3 py-2 rounded-xl border border-[#DFD5CA] bg-white text-[#2B2119] hover:border-[#6B4A35] hover:bg-[#F8F5F1] active:scale-95 text-xs font-semibold transition cursor-pointer tabular-nums"
                      >
                        {amount.toLocaleString()}៛
                      </button>
                    ))
                  : USD_PRESETS.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => setRawInput(String(amount))}
                        className="px-3.5 py-2 rounded-xl border border-[#DFD5CA] bg-white text-[#2B2119] hover:border-[#6B4A35] hover:bg-[#F8F5F1] active:scale-95 text-xs font-semibold transition cursor-pointer tabular-nums"
                      >
                        ${amount}
                      </button>
                    ))}
              </div>

              {/* On-Screen Touch Numpad */}
              <div className="grid grid-cols-3 gap-2">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => appendDigit(digit)}
                    className="h-12 rounded-xl border border-[#DFD5CA] bg-white text-[#2B2119] hover:border-[#6B4A35] hover:bg-[#F5EFE8] active:scale-95 text-lg font-bold tabular-nums transition cursor-pointer shadow-2xs"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => appendDigit("0")}
                  className="h-12 rounded-xl border border-[#DFD5CA] bg-white text-[#2B2119] hover:border-[#6B4A35] hover:bg-[#F5EFE8] active:scale-95 text-lg font-bold tabular-nums transition cursor-pointer shadow-2xs"
                >
                  0
                </button>
                {currency === "KHR" ? (
                  <button
                    type="button"
                    onClick={appendTripleZero}
                    className="h-12 rounded-xl border border-[#DFD5CA] bg-white text-[#6B4A35] hover:border-[#6B4A35] hover:bg-[#F5EFE8] active:scale-95 text-base font-bold tabular-nums transition cursor-pointer shadow-2xs"
                  >
                    000
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={appendDecimal}
                    className="h-12 rounded-xl border border-[#DFD5CA] bg-white text-[#6B4A35] hover:border-[#6B4A35] hover:bg-[#F5EFE8] active:scale-95 text-xl font-bold transition cursor-pointer shadow-2xs"
                  >
                    .
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleBackspace}
                  aria-label="Backspace"
                  className="h-12 rounded-xl border border-[#DFD5CA] bg-[#F2ECE5] text-[#2B2119] hover:bg-[#E5DBD0] active:scale-95 flex items-center justify-center transition cursor-pointer"
                >
                  <FiDelete size={20} />
                </button>
              </div>

              {/* Live Change Due / Shortfall Summary */}
              <div
                className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 ${
                  shortByKhr > 0
                    ? "bg-[#FDF6EC] border-[#E7C399]"
                    : isSufficient
                      ? "bg-[#F0FDF4] border-[#BBF7D0]"
                      : "bg-white border-[#E8E0D7]"
                }`}
              >
                <span
                  className={`text-sm font-medium ${
                    shortByKhr > 0
                      ? "text-[#9A5B13]"
                      : isSufficient
                        ? "text-[#15803D]"
                        : "text-[#8B7B6E]"
                  }`}
                >
                  {shortByKhr > 0 ? "Remaining" : "Change Due"}
                </span>

                <div className="text-right tabular-nums">
                  {shortByKhr > 0 ? (
                    <span className="text-base font-bold text-[#B4532A]">
                      Short by {shortByKhr.toLocaleString()}៛
                    </span>
                  ) : isSufficient ? (
                    <div>
                      <span className="text-lg font-bold text-[#15803D]">
                        {changeKhr === 0
                          ? "Exact (0៛)"
                          : `${changeKhr.toLocaleString()}៛`}
                      </span>
                      {changeUsdHint && (
                        <span className="ml-2 text-xs font-medium text-[#15803D]/80">
                          {changeUsdHint}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-base font-semibold text-[#B3A598]">
                      —
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Footer CTA */}
            <div className="px-5 py-4 bg-white border-t border-[#F0E9E1]">
              <button
                type="button"
                disabled={!isSufficient}
                onClick={handleConfirmCash}
                className="w-full h-12 rounded-2xl bg-[#6B4A35] hover:bg-[#583B29] disabled:opacity-45 disabled:hover:bg-[#6B4A35] disabled:cursor-not-allowed active:scale-[0.99] text-white font-semibold text-base transition cursor-pointer"
              >
                Continue to Order #
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
