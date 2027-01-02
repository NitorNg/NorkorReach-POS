import type {
  CashCurrency,
  OrderPaymentLine,
  PaymentDetails,
  SplitTenderMethod,
} from "../types";

export const USD_TO_KHR = 4000;
export const KHR_PRESETS = [5000, 10000, 20000, 50000, 100000] as const;
export const USD_PRESETS = [1, 2, 5, 10, 20, 50] as const;
export const MIXED_KHR_PRESETS = [5000, 10000, 15000, 20000] as const;
export const MIXED_USD_PRESETS = [1, 2, 5, 10] as const;
export const MAX_KHR_DIGITS = 9;
export const MAX_USD_INT_DIGITS = 4;

export function formatUsdAmount(raw: string): string {
  if (raw === "") return "$0";
  const [intPart, decPart] = raw.split(".");
  const formattedInt = Number(intPart || "0").toLocaleString();
  return decPart !== undefined
    ? `$${formattedInt}.${decPart}`
    : `$${formattedInt}`;
}

export function formatChangeUsdHint(changeKhr: number): string | null {
  if (changeKhr < USD_TO_KHR) return null;
  const usdPart = Math.floor(changeKhr / USD_TO_KHR);
  const khrRemainder = changeKhr % USD_TO_KHR;
  return khrRemainder === 0
    ? `($${usdPart})`
    : `($${usdPart} + ${khrRemainder.toLocaleString()}៛)`;
}

export function getExactUsdString(totalKhr: number): string {
  if (totalKhr <= 0) return "0";
  const exactUsd = totalKhr / USD_TO_KHR;
  if (Math.abs(exactUsd * 100 - Math.round(exactUsd * 100)) < 1e-6) {
    return Number.isInteger(exactUsd)
      ? String(exactUsd)
      : exactUsd.toFixed(2).replace(/0$/, "");
  }
  return String(Math.ceil(exactUsd));
}

export interface CashCalculationResult {
  validValue: number;
  hasInput: boolean;
  cashReceivedKhr: number;
  isSufficient: boolean;
  changeKhr: number;
  shortByKhr: number;
  changeUsdHint: string | null;
}

export function calculateCashPayment(
  rawInput: string,
  currency: CashCurrency,
  totalKhr: number
): CashCalculationResult {
  const parsedValue = rawInput === "" ? 0 : Number(rawInput);
  const validValue =
    Number.isFinite(parsedValue) && parsedValue >= 0 ? parsedValue : 0;
  const hasInput = rawInput !== "" || totalKhr === 0;
  const cashReceivedKhr =
    currency === "KHR"
      ? Math.round(validValue)
      : Math.round(validValue * USD_TO_KHR);
  const isSufficient = hasInput && cashReceivedKhr >= totalKhr;
  const changeKhr = isSufficient ? cashReceivedKhr - totalKhr : 0;
  const shortByKhr =
    hasInput && cashReceivedKhr < totalKhr ? totalKhr - cashReceivedKhr : 0;
  const changeUsdHint = isSufficient ? formatChangeUsdHint(changeKhr) : null;

  return {
    validValue,
    hasInput,
    cashReceivedKhr,
    isSufficient,
    changeKhr,
    shortByKhr,
    changeUsdHint,
  };
}

export function applyKeypadDigit(
  prev: string,
  digit: string,
  currency: CashCurrency,
  totalKhr: number
): string {
  if (!/^[0-9]$/.test(digit)) return prev;

  if (currency === "KHR") {
    if (prev === "" || prev === "0") {
      if (digit === "0") return totalKhr === 0 ? "0" : "";
      return digit;
    }
    if (prev.length >= MAX_KHR_DIGITS) return prev;
    return prev + digit;
  }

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
}

export function applyKeypadTripleZero(
  prev: string,
  currency: CashCurrency
): string {
  if (currency !== "KHR") return prev;
  if (prev === "" || prev === "0") return prev;
  if (prev.length + 3 > MAX_KHR_DIGITS) return prev;
  return prev + "000";
}

export function applyKeypadDecimal(
  prev: string,
  currency: CashCurrency
): string {
  if (currency !== "USD") return prev;
  if (prev.includes(".")) return prev;
  return prev === "" ? "0." : prev + ".";
}

export interface MixedPaymentResult {
  validValue: number;
  hasInput: boolean;
  cashKhr: number;
  qrRemainderKhr: number;
  isValidSplit: boolean;
  coversOrExceedsTotal: boolean;
}

export function calculateMixedPayment(
  rawInput: string,
  currency: CashCurrency,
  totalKhr: number
): MixedPaymentResult {
  const parsedValue = rawInput === "" ? 0 : Number(rawInput);
  const validValue =
    Number.isFinite(parsedValue) && parsedValue >= 0 ? parsedValue : 0;
  const hasInput = rawInput !== "";
  const cashKhr =
    currency === "KHR"
      ? Math.round(validValue)
      : Math.round(validValue * USD_TO_KHR);
  const qrRemainderKhr = Math.max(0, totalKhr - cashKhr);
  const coversOrExceedsTotal = hasInput && totalKhr > 0 && cashKhr >= totalKhr;
  const isValidSplit = hasInput && cashKhr > 0 && cashKhr < totalKhr;

  return {
    validValue,
    hasInput,
    cashKhr,
    qrRemainderKhr,
    isValidSplit,
    coversOrExceedsTotal,
  };
}

export interface SplitPaymentsSummary {
  paidKhr: number;
  remainingKhr: number;
  isComplete: boolean;
  cashTotalKhr: number;
  abaTotalKhr: number;
  acledaTotalKhr: number;
}

export function summarizeSplitPayments(
  lines: readonly OrderPaymentLine[],
  totalKhr: number
): SplitPaymentsSummary {
  let cashTotalKhr = 0;
  let abaTotalKhr = 0;
  let acledaTotalKhr = 0;

  for (const line of lines) {
    const amt = Math.max(0, Math.round(Number(line.amount) || 0));
    if (line.method === "cash") cashTotalKhr += amt;
    else if (line.method === "aba") abaTotalKhr += amt;
    else if (line.method === "acleda") acledaTotalKhr += amt;
  }

  const paidKhr = cashTotalKhr + abaTotalKhr + acledaTotalKhr;
  const remainingKhr = Math.max(0, totalKhr - paidKhr);
  const isComplete = totalKhr > 0 ? paidKhr >= totalKhr : true;

  return {
    paidKhr,
    remainingKhr,
    isComplete,
    cashTotalKhr,
    abaTotalKhr,
    acledaTotalKhr,
  };
}

export interface SplitEntryResolution {
  amountKhr: number;
  isFullRemainder: boolean;
  isValid: boolean;
  exceedsRemaining: boolean;
}

export function resolveSplitEntryAmount(
  rawInput: string,
  currency: CashCurrency,
  remainingKhr: number
): SplitEntryResolution {
  if (remainingKhr <= 0) {
    return {
      amountKhr: 0,
      isFullRemainder: false,
      isValid: false,
      exceedsRemaining: false,
    };
  }

  if (rawInput.trim() === "") {
    return {
      amountKhr: remainingKhr,
      isFullRemainder: true,
      isValid: true,
      exceedsRemaining: false,
    };
  }

  const parsed = Number(rawInput);
  const validVal = Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  const amountKhr =
    currency === "KHR"
      ? Math.round(validVal)
      : Math.round(validVal * USD_TO_KHR);

  if (amountKhr <= 0) {
    return {
      amountKhr: 0,
      isFullRemainder: false,
      isValid: false,
      exceedsRemaining: false,
    };
  }

  if (amountKhr > remainingKhr) {
    return {
      amountKhr,
      isFullRemainder: false,
      isValid: false,
      exceedsRemaining: true,
    };
  }

  return {
    amountKhr,
    isFullRemainder: amountKhr === remainingKhr,
    isValid: true,
    exceedsRemaining: false,
  };
}

export function buildMixedPaymentDetails(
  lines: readonly OrderPaymentLine[]
): PaymentDetails {
  const cleanLines: OrderPaymentLine[] = lines
    .map((line) => ({
      method: line.method,
      amount: Math.max(0, Math.round(Number(line.amount) || 0)),
    }))
    .filter((line) => line.amount > 0);

  if (cleanLines.length === 1) {
    const only = cleanLines[0];
    if (only.method === "cash") {
      return {
        payment_method: "cash",
        qr_bank: null,
        cash_received: only.amount,
        change_given: 0,
        qr_amount: null,
        payments: [],
      };
    }
    return {
      payment_method: "qr",
      qr_bank: only.method,
      cash_received: null,
      change_given: null,
      qr_amount: null,
      payments: [],
    };
  }

  const summary = summarizeSplitPayments(cleanLines, 0);
  const qrTotal = summary.abaTotalKhr + summary.acledaTotalKhr;
  const singleBank =
    summary.abaTotalKhr > 0 && summary.acledaTotalKhr === 0
      ? "aba"
      : summary.acledaTotalKhr > 0 && summary.abaTotalKhr === 0
        ? "acleda"
        : null;

  return {
    payment_method: "mixed",
    qr_bank: singleBank,
    cash_received: summary.cashTotalKhr > 0 ? summary.cashTotalKhr : null,
    change_given: summary.cashTotalKhr > 0 ? 0 : null,
    qr_amount: qrTotal > 0 ? qrTotal : null,
    payments: cleanLines,
  };
}

export function formatSplitMethodLabel(method: SplitTenderMethod): string {
  if (method === "cash") return "Cash";
  if (method === "aba") return "ABA";
  return "ACLEDA";
}

export function formatSplitSummary(lines: readonly OrderPaymentLine[]): string {
  return lines
    .map(
      (line) =>
        `${formatSplitMethodLabel(line.method)} ${line.amount.toLocaleString()}៛`
    )
    .join(", ");
}
