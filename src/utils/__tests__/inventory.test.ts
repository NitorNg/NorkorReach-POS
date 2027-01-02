import { describe, expect, it } from "vitest";
import {
  cleanStockNumber,
  formatShortDate,
  getStockStatus,
} from "../inventory";

describe("inventory utilities", () => {
  it("classifies stock status accurately at boundaries", () => {
    expect(getStockStatus({ quantity: 0, low_threshold: 5 })).toBe("out");
    expect(getStockStatus({ quantity: -1, low_threshold: 5 })).toBe("out");
    expect(getStockStatus({ quantity: 5, low_threshold: 5 })).toBe("low");
    expect(getStockStatus({ quantity: 2.5, low_threshold: 5 })).toBe("low");
    expect(getStockStatus({ quantity: 5.01, low_threshold: 5 })).toBe(
      "in_stock"
    );
  });

  it("eliminates IEEE-754 floating-point drift in stock arithmetic", () => {
    expect(cleanStockNumber(0.1 + 0.2)).toBe(0.3);
    expect(cleanStockNumber(1.2 + 0.4)).toBe(1.6);
  });

  it("formats dates in Asia/Phnom_Penh timezone", () => {
    expect(formatShortDate(null)).toBe("—");

    // 2027-01-01 23:30 in Phnom Penh (+07:00) is 2027-01-01T16:30:00Z
    const refNow = new Date("2027-01-01T16:30:00Z");
    expect(formatShortDate("2027-01-01T02:00:00Z", refNow)).toBe("Today");
    expect(formatShortDate("2026-12-31T10:00:00Z", refNow)).toBe("Dec 31");
  });
});
