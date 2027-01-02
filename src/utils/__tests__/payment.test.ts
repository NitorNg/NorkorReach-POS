import { describe, expect, it } from "vitest";
import {
  applyKeypadDecimal,
  applyKeypadDigit,
  applyKeypadTripleZero,
  buildMixedPaymentDetails,
  calculateCashPayment,
  calculateMixedPayment,
  formatChangeUsdHint,
  formatSplitSummary,
  formatUsdAmount,
  getExactUsdString,
  resolveSplitEntryAmount,
  summarizeSplitPayments,
  USD_TO_KHR,
} from "../payment";

describe("payment utilities", () => {
  it("calculates KHR cash received, change, and shortfall accurately", () => {
    const exact = calculateCashPayment("12000", "KHR", 12000);
    expect(exact.isSufficient).toBe(true);
    expect(exact.changeKhr).toBe(0);
    expect(exact.shortByKhr).toBe(0);

    const overpaid = calculateCashPayment("20000", "KHR", 12000);
    expect(overpaid.isSufficient).toBe(true);
    expect(overpaid.changeKhr).toBe(8000);
    expect(overpaid.changeUsdHint).toBe("($2)");

    const short = calculateCashPayment("5000", "KHR", 12000);
    expect(short.isSufficient).toBe(false);
    expect(short.shortByKhr).toBe(7000);
    expect(short.changeKhr).toBe(0);

    const empty = calculateCashPayment("", "KHR", 12000);
    expect(empty.hasInput).toBe(false);
    expect(empty.isSufficient).toBe(false);
    expect(empty.shortByKhr).toBe(0);
  });

  it("converts USD cash at $1 = 4,000៛ and computes mixed USD + Riel hints", () => {
    const res = calculateCashPayment("5", "USD", 6000);
    expect(res.cashReceivedKhr).toBe(5 * USD_TO_KHR);
    expect(res.isSufficient).toBe(true);
    expect(res.changeKhr).toBe(14000);
    expect(res.changeUsdHint).toBe("($3 + 2,000៛)");
  });

  it("allows empty or 0 input on free (0៛) orders", () => {
    const freeEmpty = calculateCashPayment("", "KHR", 0);
    expect(freeEmpty.hasInput).toBe(true);
    expect(freeEmpty.isSufficient).toBe(true);
    expect(freeEmpty.changeKhr).toBe(0);
  });

  it("formats USD display strings and exact USD presets cleanly", () => {
    expect(formatUsdAmount("")).toBe("$0");
    expect(formatUsdAmount("5")).toBe("$5");
    expect(formatUsdAmount("2.")).toBe("$2.");
    expect(formatUsdAmount("2.50")).toBe("$2.50");

    expect(getExactUsdString(0)).toBe("0");
    expect(getExactUsdString(8000)).toBe("2");
    expect(getExactUsdString(6000)).toBe("1.5");
    expect(getExactUsdString(5000)).toBe("1.25");
    expect(formatChangeUsdHint(3000)).toBeNull();
  });

  it("enforces keypad input guards in KHR and USD modes", () => {
    expect(applyKeypadDigit("", "0", "KHR", 8000)).toBe("");
    expect(applyKeypadDigit("", "0", "KHR", 0)).toBe("0");
    expect(applyKeypadTripleZero("", "KHR")).toBe("");
    expect(applyKeypadTripleZero("15", "KHR")).toBe("15000");
    expect(applyKeypadTripleZero("1234567", "KHR")).toBe("1234567");

    let usd = "";
    usd = applyKeypadDecimal(usd, "USD");
    expect(usd).toBe("0.");
    usd = applyKeypadDigit(usd, "2", "USD", 8000);
    usd = applyKeypadDigit(usd, "5", "USD", 8000);
    usd = applyKeypadDigit(usd, "9", "USD", 8000);
    expect(usd).toBe("0.25");
  });

  it("upholds accounting conservation invariant across KHR and USD matrices", () => {
    const totals = [0, 4000, 5000, 6000, 8000, 10000, 18000, 46000];
    const khrInputs = ["0", "2000", "4000", "10000", "20000", "50000", "100000"];
    const usdInputs = ["0.5", "1", "2", "2.5", "5", "10", "20", "50"];

    for (const total of totals) {
      for (const raw of khrInputs) {
        const r = calculateCashPayment(raw, "KHR", total);
        if (r.isSufficient) {
          expect(r.cashReceivedKhr - r.changeKhr).toBe(total);
          expect(r.shortByKhr).toBe(0);
        } else {
          expect(r.cashReceivedKhr + r.shortByKhr).toBe(total);
          expect(r.changeKhr).toBe(0);
        }
      }

      for (const raw of usdInputs) {
        const r = calculateCashPayment(raw, "USD", total);
        if (r.isSufficient) {
          expect(r.cashReceivedKhr - r.changeKhr).toBe(total);
          expect(r.shortByKhr).toBe(0);
        } else {
          expect(r.cashReceivedKhr + r.shortByKhr).toBe(total);
          expect(r.changeKhr).toBe(0);
        }
      }
    }
  });

  it("calculates mixed Cash + QR splits and preserves cash + qr === total", () => {
    const khrSplit = calculateMixedPayment("10000", "KHR", 33000);
    expect(khrSplit.isValidSplit).toBe(true);
    expect(khrSplit.coversOrExceedsTotal).toBe(false);
    expect(khrSplit.cashKhr).toBe(10000);
    expect(khrSplit.qrRemainderKhr).toBe(23000);
    expect(khrSplit.cashKhr + khrSplit.qrRemainderKhr).toBe(33000);

    const usdSplit = calculateMixedPayment("5", "USD", 33000);
    expect(usdSplit.isValidSplit).toBe(true);
    expect(usdSplit.cashKhr).toBe(20000);
    expect(usdSplit.qrRemainderKhr).toBe(13000);
    expect(usdSplit.cashKhr + usdSplit.qrRemainderKhr).toBe(33000);

    const fullCash = calculateMixedPayment("33000", "KHR", 33000);
    expect(fullCash.isValidSplit).toBe(false);
    expect(fullCash.coversOrExceedsTotal).toBe(true);
    expect(fullCash.qrRemainderKhr).toBe(0);

    const zeroCash = calculateMixedPayment("0", "KHR", 33000);
    expect(zeroCash.isValidSplit).toBe(false);
    expect(zeroCash.coversOrExceedsTotal).toBe(false);
  });

  it("supports multi-tender splits across Cash, ABA, and ACLEDA with empty-input remainder rule", () => {
    const emptyRes = resolveSplitEntryAmount("", "KHR", 36000);
    expect(emptyRes.isValid).toBe(true);
    expect(emptyRes.isFullRemainder).toBe(true);
    expect(emptyRes.amountKhr).toBe(36000);

    const partialUsd = resolveSplitEntryAmount("2.5", "USD", 36000);
    expect(partialUsd.isValid).toBe(true);
    expect(partialUsd.amountKhr).toBe(10000);

    const overRes = resolveSplitEntryAmount("40000", "KHR", 36000);
    expect(overRes.isValid).toBe(false);
    expect(overRes.exceedsRemaining).toBe(true);

    const threeWay = [
      { method: "cash" as const, amount: 10000 },
      { method: "aba" as const, amount: 12000 },
      { method: "acleda" as const, amount: 14000 },
    ];
    const sum = summarizeSplitPayments(threeWay, 36000);
    expect(sum.isComplete).toBe(true);
    expect(sum.remainingKhr).toBe(0);
    expect(sum.cashTotalKhr + sum.abaTotalKhr + sum.acledaTotalKhr).toBe(36000);

    const details = buildMixedPaymentDetails(threeWay);
    expect(details.payment_method).toBe("mixed");
    expect(details.qr_bank).toBeNull();
    expect(details.cash_received).toBe(10000);
    expect(details.qr_amount).toBe(26000);
    expect(details.payments).toEqual(threeWay);
    expect(formatSplitSummary(threeWay)).toBe(
      "Cash 10,000៛, ABA 12,000៛, ACLEDA 14,000៛"
    );

    const singleFallback = buildMixedPaymentDetails([
      { method: "aba", amount: 12000 },
    ]);
    expect(singleFallback.payment_method).toBe("qr");
    expect(singleFallback.qr_bank).toBe("aba");
  });
});
