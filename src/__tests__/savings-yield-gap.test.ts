import { describe, expect, it } from "vitest";
import {
  calculateSavingsYieldGap,
  clampApyPercent,
  monthlyRateFromApyPercent,
  projectSavingsPath,
  SAVINGS_YIELD_DEFAULTS,
} from "@/lib/savings-yield-gap";

describe("savings yield gap math", () => {
  it("compounds APY monthly so a full year matches the stated yield", () => {
    const result = projectSavingsPath({
      balance: 10_000,
      apyPercent: 4.25,
      monthlyContribution: 0,
      years: 1,
    });

    expect(result.endingBalance).toBeCloseTo(10_425, 6);
    expect(result.interestEarned).toBeCloseTo(425, 6);
  });

  it("shows the first-year gap between a 0.40% account and a 4.25% account", () => {
    const result = calculateSavingsYieldGap({
      balance: SAVINGS_YIELD_DEFAULTS.balance,
      currentApyPercent: SAVINGS_YIELD_DEFAULTS.currentApyPercent,
      targetApyPercent: SAVINGS_YIELD_DEFAULTS.targetApyPercent,
      monthlyContribution: 0,
      years: 1,
    });

    expect(result.annualGap).toBeCloseTo(385, 6);
    expect(result.horizonGap).toBeCloseTo(385, 6);
  });

  it("widens the gap over 10 years because missed interest also compounds", () => {
    const result = calculateSavingsYieldGap({
      balance: 10_000,
      currentApyPercent: 0.4,
      targetApyPercent: 4.25,
      monthlyContribution: 0,
      years: 10,
    });

    expect(result.current.endingBalance).toBeCloseTo(10_000 * 1.004 ** 10, 4);
    expect(result.target.endingBalance).toBeCloseTo(10_000 * 1.0425 ** 10, 4);
    expect(result.horizonGap).toBeGreaterThan(result.annualGap * 10);
  });

  it("adds monthly contributions on both paths", () => {
    const withDeposits = projectSavingsPath({
      balance: 1_000,
      apyPercent: 0,
      monthlyContribution: 50,
      years: 1,
    });

    expect(withDeposits.endingBalance).toBe(1_600);
    expect(withDeposits.totalDeposited).toBe(1_600);
    expect(withDeposits.interestEarned).toBe(0);
  });

  it("returns a zero gap when both yields match", () => {
    const result = calculateSavingsYieldGap({
      balance: 8_000,
      currentApyPercent: 3.5,
      targetApyPercent: 3.5,
      monthlyContribution: 25,
      years: 5,
    });

    expect(result.annualGap).toBe(0);
    expect(result.horizonGap).toBe(0);
  });

  it("clamps invalid rates and keeps the monthly conversion stable", () => {
    expect(clampApyPercent(-2)).toBe(0);
    expect(clampApyPercent(40)).toBe(20);
    expect(monthlyRateFromApyPercent(0)).toBe(0);
  });
});
