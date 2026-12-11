import { describe, expect, it } from "vitest";
import {
  calculateMonthlyPayment,
  clampNonNegative,
  formatPercent,
  formatUsd,
  formatUsdRange,
  normalizeRange,
} from "@/lib/rate-audit/math";

describe("math utilities", () => {
  it("computes standard monthly amortization accurately", () => {
    // $300,000 at 6.00% APR over 360 months -> ~$1,798.65/mo
    const payment = calculateMonthlyPayment(300_000, 0.06, 360);
    expect(payment).toBeCloseTo(1798.65, 2);

    // $25,000 auto loan at 8.00% APR over 48 months -> ~$610.32/mo
    const autoPayment = calculateMonthlyPayment(25_000, 0.08, 48);
    expect(autoPayment).toBeCloseTo(610.32, 2);
  });

  it("handles 0% APR and invalid inputs safely without NaN or Infinity", () => {
    expect(calculateMonthlyPayment(12_000, 0, 48)).toBe(250);
    expect(calculateMonthlyPayment(12_000, -0.05, 48)).toBe(250);
    expect(calculateMonthlyPayment(0, 0.06, 360)).toBe(0);
    expect(calculateMonthlyPayment(100_000, 0.06, 0)).toBe(0);
    expect(calculateMonthlyPayment(Number.NaN, 0.06, 360)).toBe(0);
  });

  it("clamps negative values to 0 and normalizes ranges", () => {
    expect(clampNonNegative(-123.45)).toBe(0);
    expect(clampNonNegative(Number.NaN)).toBe(0);
    expect(clampNonNegative(42.5)).toBe(42.5);

    expect(normalizeRange(-50, 200.6)).toEqual({ low: 0, high: 201 });
    expect(normalizeRange(300, 100)).toEqual({ low: 100, high: 300 });
  });

  it("formats USD and percentage strings cleanly", () => {
    expect(formatUsd(1234.6)).toBe("$1,235");
    expect(formatUsdRange(500, 1200)).toBe("$500–$1,200");
    expect(formatUsdRange(500, 500)).toBe("$500");
    expect(formatPercent(0.0723)).toBe("7.23%");
    expect(formatPercent(0.05, 0)).toBe("5%");
  });
});
