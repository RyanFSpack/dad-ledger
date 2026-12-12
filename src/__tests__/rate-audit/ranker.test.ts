import { describe, expect, it } from "vitest";
import { BENCHMARKS } from "@/data/benchmarks";
import { calculateSavingsLeak } from "@/lib/rate-audit/calculators";
import { rankHouseholdAudit, rankLeaks } from "@/lib/rate-audit/ranker";
import type { BenchmarkSet, LeakResult } from "@/lib/rate-audit/types";

describe("ranker", () => {
  it("ranks Top 3 by descending midpoint and breaks ties in favor of rate_math", () => {
    const results: LeakResult[] = [
      {
        id: "subscriptions",
        category: "spend_gap",
        low: 400,
        high: 600, // midpoint 500
        usedFallback: false,
        benchmarkIds: ["subscription_unit_cost"],
        flags: { open_window: true },
        mathSummary: "subs",
      },
      {
        id: "savings",
        category: "rate_math",
        low: 400,
        high: 600, // midpoint 500 (tie with subs, rate_math wins)
        usedFallback: false,
        benchmarkIds: ["hysa_competitive_range"],
        flags: { open_window: true },
        mathSummary: "savings",
      },
      {
        id: "credit_cards",
        category: "rate_math",
        low: 1000,
        high: 2000, // midpoint 1500
        usedFallback: false,
        benchmarkIds: ["credit_card_avg_apr"],
        flags: { open_window: true },
        mathSummary: "cc",
      },
      {
        id: "insurance",
        category: "spend_gap",
        low: 100,
        high: 200, // midpoint 150
        usedFallback: false,
        benchmarkIds: ["insurance_switch_range"],
        flags: { open_window: true },
        mathSummary: "ins",
      },
    ];

    const summary = rankLeaks(results);
    expect(summary.top3.map((r) => r.id)).toEqual([
      "credit_cards",
      "savings",
      "subscriptions",
    ]);
    expect(summary.remaining.map((r) => r.id)).toEqual(["insurance"]);
    // Headline range = sum of Top 3 only (excludes insurance)
    expect(summary.headlineRange).toEqual({
      low: 1000 + 400 + 400,
      high: 2000 + 600 + 600,
    });
    expect(summary.shieldStatus).toBe("open_window");
  });

  it("handles 0-leak and <3-leak household states cleanly", () => {
    const zeroSummary = rankLeaks([
      {
        id: "mortgage",
        category: "rate_math",
        low: 0,
        high: 0,
        usedFallback: false,
        benchmarkIds: ["mortgage_30yr_fixed"],
        flags: { locked_door: true },
        mathSummary: "locked",
      },
    ]);
    expect(zeroSummary.top3).toEqual([]);
    expect(zeroSummary.headlineRange).toEqual({ low: 0, high: 0 });
    expect(zeroSummary.shieldStatus).toBe("locked_door");
    expect(zeroSummary.lockedDoors).toEqual(["mortgage"]);

    const twoLeaks = rankLeaks([
      {
        id: "savings",
        category: "rate_math",
        low: 300,
        high: 500,
        usedFallback: false,
        benchmarkIds: ["hysa_competitive_range"],
        flags: { open_window: true },
        mathSummary: "savings",
      },
      {
        id: "mortgage",
        category: "rate_math",
        low: 0,
        high: 0,
        usedFallback: false,
        benchmarkIds: ["mortgage_30yr_fixed"],
        flags: { locked_door: true },
        mathSummary: "locked",
      },
    ]);
    expect(twoLeaks.top3).toHaveLength(1);
    expect(twoLeaks.headlineRange).toEqual({ low: 300, high: 500 });
    expect(twoLeaks.shieldStatus).toBe("mixed");
  });

  it("excludes modules whose benchmark is forced to verified: false from Top 3 and headline total", () => {
    const savingsInput = {
      balanceBucket: "30k_60k" as const,
      location: "big_bank" as const,
    };

    // Baseline with verified: true produces a positive dollar figure
    const verifiedLeak = calculateSavingsLeak(savingsInput, BENCHMARKS);
    expect(verifiedLeak.low).toBeGreaterThan(0);
    expect(verifiedLeak.high).toBeGreaterThan(0);

    // Inject a cloned BenchmarkSet where savings_national_avg is forced to verified: false
    const unverifiedBenchmarks: BenchmarkSet = {
      ...BENCHMARKS,
      savings_national_avg: {
        ...BENCHMARKS.savings_national_avg,
        value: null,
        verified: false,
      },
    };

    const unverifiedLeak = calculateSavingsLeak(
      savingsInput,
      unverifiedBenchmarks
    );
    expect(unverifiedLeak.low).toBe(0);
    expect(unverifiedLeak.high).toBe(0);
    expect(unverifiedLeak.flags.unverifiedBenchmark).toBe(true);
    expect(unverifiedLeak.flags.excludedFromTotals).toBe(true);

    const auditSummary = rankHouseholdAudit(
      {
        triage: ["savings", "credit_cards"],
        savings: savingsInput,
        creditCards: { balanceBucket: "7k_15k", aprBucket: "22_26" },
        insurance: {
          yearsSinceShopped: "under_1",
          monthlySpendBucket: "150_250",
        },
        wirelessInternet: {
          lines: "2",
          cellMonthlyBucket: "60_110",
          internetMonthlyBucket: "55_80",
        },
        subscriptions: { countBucket: "0_3" },
      },
      unverifiedBenchmarks
    );

    expect(auditSummary.excludedUnverified).toContain("savings");
    expect(auditSummary.top3.map((r) => r.id)).toEqual(["credit_cards"]);
    expect(auditSummary.headlineRange.low).toBe(
      auditSummary.top3[0].low
    );
    expect(auditSummary.headlineRange.high).toBe(
      auditSummary.top3[0].high
    );
  });
});
