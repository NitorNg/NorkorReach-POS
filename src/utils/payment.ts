import type { CashCurrency } from "../types";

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
