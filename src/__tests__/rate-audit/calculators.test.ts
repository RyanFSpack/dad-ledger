import { describe, expect, it } from "vitest";
import { BENCHMARKS, type BenchmarkId } from "@/data/benchmarks";
import {
  AUTO_APR_BUCKETS,
  AUTO_BALANCE_BUCKETS,
  CREDIT_CARD_APR_BUCKETS,
  CREDIT_CARD_BALANCE_BUCKETS,
  HELOC_BALANCE_BUCKETS,
  HELOC_RATE_BUCKETS,
  INSURANCE_MONTHLY_BUCKETS,
  INTERNET_MONTHLY_BUCKETS,
  MORTGAGE_BALANCE_BUCKETS,
  MORTGAGE_RATE_BUCKETS,
  SAVINGS_BALANCE_BUCKETS,
  STUDENT_LOAN_APR_BUCKETS,
  STUDENT_LOAN_BALANCE_BUCKETS,
  SUBSCRIPTION_CUT_COUNTS,
  WIRELESS_LINE_COUNTS,
  WIRELESS_MONTHLY_BUCKETS,
} from "@/data/buckets";
import {
  calculateAllLeaks,
  calculateAutoLeak,
  calculateCreditCardLeak,
  calculateHelocLeak,
  calculateInsuranceLeak,
  calculateMortgageLeak,
  calculateSavingsLeak,
  calculateStudentLoanLeak,
  calculateSubscriptionsLeak,
  calculateWirelessInternetLeak,
} from "@/lib/rate-audit/calculators";
import type {
  AutoAprBucketId,
  AutoBalanceBucketId,
  BenchmarkSet,
  CreditCardAprBucketId,
  CreditCardBalanceBucketId,
  HelocBalanceBucketId,
  HelocRateBucketId,
  InsuranceMonthlyBucketId,
  InsuranceShoppedBucketId,
  InternetMonthlyBucketId,
  MortgageBalanceBucketId,
  MortgageRateBucketId,
  SavingsBalanceBucketId,
  SavingsLocationId,
  StudentLoanAprBucketId,
  StudentLoanBalanceBucketId,
  StudentLoanTypeId,
  SubscriptionCountBucketId,
  WirelessLinesBucketId,
  WirelessMonthlyBucketId,
} from "@/lib/rate-audit/types";

function createFullyVerifiedTestBenchmarks(): BenchmarkSet {
  return {
    ...BENCHMARKS,
    student_loan_private_refi: {
      ...BENCHMARKS.student_loan_private_refi,
      value: 0.055,
      verified: true,
    },
    insurance_switch_range: {
      ...BENCHMARKS.insurance_switch_range,
      value: { low: 0.05, high: 0.15 },
      verified: true,
    },
    wireless_plan_benchmark: {
      ...BENCHMARKS.wireless_plan_benchmark,
      value: { low: 25, high: 40 },
      verified: true,
    },
    broadband_benchmark: {
      ...BENCHMARKS.broadband_benchmark,
      value: { low: 60, high: 75 },
      verified: true,
    },
    subscription_unit_cost: {
      ...BENCHMARKS.subscription_unit_cost,
      value: { low: 12, high: 18 },
      verified: true,
    },
  };
}

describe("calculators", () => {
  it("calculates savings leak and respects HYSA locked_door and mix 50% rule", () => {
    const bigBank = calculateSavingsLeak({
      balanceBucket: "15k_30k",
      location: "big_bank",
    });
    expect(bigBank.id).toBe("savings");
    expect(bigBank.category).toBe("rate_math");
    expect(bigBank.low).toBeGreaterThan(0);
    expect(bigBank.high).toBeGreaterThanOrEqual(bigBank.low);
    expect(bigBank.usedFallback).toBe(false);

    const mix = calculateSavingsLeak({
      balanceBucket: "15k_30k",
      location: "mix",
    });
    expect(mix.low).toBe(Math.round(15_000 * 0.5 * (0.035 - 0.0039)));

    const notSure = calculateSavingsLeak({
      balanceBucket: "15k_30k",
      location: "not_sure",
    });
    expect(notSure.usedFallback).toBe(true);
    expect(notSure.low).toBe(bigBank.low);

    const hysa = calculateSavingsLeak({
      balanceBucket: "60k_plus",
      location: "hysa",
    });
    expect(hysa.low).toBe(0);
    expect(hysa.high).toBe(0);
    expect(hysa.flags.locked_door).toBe(true);
  });

  it("calculates credit card leak, paid-in-full guardrail, and Not sure fallback", () => {
    const paidInFull = calculateCreditCardLeak({
      balanceBucket: "0",
      aprBucket: "22_26",
    });
    expect(paidInFull.low).toBe(0);
    expect(paidInFull.high).toBe(0);
    expect(paidInFull.flags.locked_door).toBe(true);

    const notSure = calculateCreditCardLeak({
      balanceBucket: "7k_15k",
      aprBucket: "not_sure",
    });
    expect(notSure.usedFallback).toBe(true);
    expect(notSure.benchmarkIds).toContain("credit_card_avg_apr");
    expect(notSure.low).toBeGreaterThan(0);
    expect(notSure.high).toBeGreaterThanOrEqual(notSure.low);
  });

  it("enforces mortgage 4.5% locked_door, ARM priority risk alert, and same-term refi math", () => {
    const locked = calculateMortgageLeak({
      balanceBucket: "300k_500k",
      rateBucket: "4_5_5_9",
    });
    expect(locked.low).toBe(0);
    expect(locked.high).toBe(0);
    expect(locked.flags.locked_door).toBe(true);

    const arm = calculateMortgageLeak({
      balanceBucket: "300k_500k",
      rateBucket: "arm_or_not_sure",
    });
    expect(arm.low).toBe(0);
    expect(arm.high).toBe(0);
    expect(arm.usedFallback).toBe(true);
    expect(arm.flags.priority_risk_alert).toBe(true);

    // At 7.23% PMMS (threshold 7.98%), 7.0-7.75% midpoint (7.375%) is locked
    const belowThreshold = calculateMortgageLeak({
      balanceBucket: "300k_500k",
      rateBucket: "7_0_7_75",
    });
    expect(belowThreshold.flags.locked_door).toBe(true);
    expect(belowThreshold.low).toBe(0);

    // 7.75%+ straddles 7.98% and is capped top bucket (high 8.75% >= 7.98%) -> Worth a look open window, NOT locked
    const straddlingTopBucket = calculateMortgageLeak({
      balanceBucket: "300k_500k",
      rateBucket: "7_75_plus",
    });
    expect(straddlingTopBucket.flags.locked_door).toBeUndefined();
    expect(straddlingTopBucket.flags.open_window).toBe(true);
    expect(straddlingTopBucket.flags.worthALook).toBe(true);
    expect(straddlingTopBucket.high).toBeGreaterThan(0);

    // When PMMS is 6.00%, 7.75%+ exceeds PMMS + 0.75% -> open_window + positive savings
    const lowerPmmsBenchmarks: BenchmarkSet = {
      ...BENCHMARKS,
      mortgage_30yr_fixed: {
        ...BENCHMARKS.mortgage_30yr_fixed,
        value: 0.06,
        verified: true,
      },
    };
    const highRate = calculateMortgageLeak(
      {
        balanceBucket: "300k_500k",
        rateBucket: "7_75_plus",
      },
      lowerPmmsBenchmarks
    );
    expect(highRate.flags.open_window).toBe(true);
    expect(highRate.low).toBeGreaterThan(0);
    expect(highRate.high).toBeGreaterThan(highRate.low);
  });

  it("calculates auto loan, HELOC, and student loan (federal shield vs private)", () => {
    const auto = calculateAutoLeak({
      balanceBucket: "20k_35k",
      aprBucket: "10_14",
    });
    expect(auto.low).toBeGreaterThan(0);

    const autoNotSure = calculateAutoLeak({
      balanceBucket: "20k_35k",
      aprBucket: "not_sure",
    });
    expect(autoNotSure.usedFallback).toBe(true);
    expect(autoNotSure.low).toBe(0);

    const heloc = calculateHelocLeak({
      balanceBucket: "15k_35k",
      rateBucket: "8_9_5",
    });
    expect(heloc.flags.open_window).toBe(true);
    expect(heloc.extraNotes?.[0]).toContain("Fed Hike Sensitivity");
    expect(heloc.high).toBeGreaterThan(0);

    const fedLoans = calculateStudentLoanLeak({
      balanceBucket: "35k_75k",
      loanType: "federal",
      aprBucket: "not_sure",
    });
    expect(fedLoans.usedFallback).toBe(true);
    expect(fedLoans.flags.federalProtectionWarning).toBe(true);
    expect(fedLoans.low).toBe(Math.round(35_000 * 0.0025));
    expect(fedLoans.high).toBe(Math.round(75_000 * 0.0025));

    // Verified private student loan at 9%+ shows a leak vs 6.74% benchmark
    const privateLeak = calculateStudentLoanLeak({
      balanceBucket: "35k_75k",
      loanType: "private",
      aprBucket: "9_plus",
    });
    expect(privateLeak.flags.open_window).toBe(true);
    expect(privateLeak.low).toBe(Math.round(35_000 * (0.105 - 0.0674)));
    expect(privateLeak.high).toBe(Math.round(75_000 * (0.105 - 0.0674)));

    // Private student loan <= 7.74% (e.g. 5-7% bucket) is locked
    const privateLocked = calculateStudentLoanLeak({
      balanceBucket: "35k_75k",
      loanType: "private",
      aprBucket: "5_7",
    });
    expect(privateLocked.flags.locked_door).toBe(true);
    expect(privateLocked.low).toBe(0);

    // Unverified private student loan benchmark still returns $0 + excluded
    const unverifiedPrivate = calculateStudentLoanLeak(
      {
        balanceBucket: "35k_75k",
        loanType: "private",
        aprBucket: "9_plus",
      },
      {
        ...BENCHMARKS,
        student_loan_private_refi: {
          ...BENCHMARKS.student_loan_private_refi,
          value: null,
          verified: false,
        },
      }
    );
    expect(unverifiedPrivate.low).toBe(0);
    expect(unverifiedPrivate.high).toBe(0);
    expect(unverifiedPrivate.flags.unverifiedBenchmark).toBe(true);
    expect(unverifiedPrivate.flags.excludedFromTotals).toBe(true);
  });

  it("computes verified spend-gap modules and returns $0 + unverifiedBenchmark when forced unverified", () => {
    const insFivePlus = calculateInsuranceLeak({
      yearsSinceShopped: "5_plus",
      monthlySpendBucket: "not_sure",
    });
    expect(insFivePlus.low).toBe(100);
    expect(insFivePlus.high).toBe(461);
    expect(insFivePlus.usedFallback).toBe(true);
    expect(insFivePlus.flags.open_window).toBe(true);

    const insRecent = calculateInsuranceLeak({
      yearsSinceShopped: "1_2",
      monthlySpendBucket: "250_400",
    });
    expect(insRecent.low).toBe(0);
    expect(insRecent.high).toBe(0);
    expect(insRecent.flags.locked_door).toBe(true);

    const wirelessDefault = calculateWirelessInternetLeak({
      lines: "2",
      cellMonthlyBucket: "160_220",
      internetMonthlyBucket: "80_110",
    });
    expect(wirelessDefault.low).toBe(
      12 * (160 - 2 * 44) + 12 * (80 - 55)
    );
    expect(wirelessDefault.high).toBe(
      12 * (220 - 2 * 44) + 12 * (110 - 40)
    );

    const subsDefault = calculateSubscriptionsLeak({ countBucket: "8_12" });
    expect(subsDefault.low).toBe(12 * 2 * 16);
    expect(subsDefault.high).toBe(12 * 3 * 16);

    const unverifiedBenchmarks: BenchmarkSet = {
      ...BENCHMARKS,
      insurance_switch_range: {
        ...BENCHMARKS.insurance_switch_range,
        value: null,
        verified: false,
      },
      wireless_plan_benchmark: {
        ...BENCHMARKS.wireless_plan_benchmark,
        value: null,
        verified: false,
      },
      subscription_unit_cost: {
        ...BENCHMARKS.subscription_unit_cost,
        value: null,
        verified: false,
      },
    };

    const insUnverified = calculateInsuranceLeak(
      { yearsSinceShopped: "3_4", monthlySpendBucket: "250_400" },
      unverifiedBenchmarks
    );
    expect(insUnverified.low).toBe(0);
    expect(insUnverified.flags.unverifiedBenchmark).toBe(true);

    const wirelessUnverified = calculateWirelessInternetLeak(
      {
        lines: "2",
        cellMonthlyBucket: "160_220",
        internetMonthlyBucket: "80_110",
      },
      unverifiedBenchmarks
    );
    expect(wirelessUnverified.low).toBe(0);
    expect(wirelessUnverified.flags.unverifiedBenchmark).toBe(true);

    const subsUnverified = calculateSubscriptionsLeak(
      { countBucket: "8_12" },
      unverifiedBenchmarks
    );
    expect(subsUnverified.low).toBe(0);
    expect(subsUnverified.flags.unverifiedBenchmark).toBe(true);
  });

  it("maintains 0 <= low <= high invariant across all buckets and valid benchmarkIds", () => {
    const verifiedSet = createFullyVerifiedTestBenchmarks();
    const allResults = [];

    for (const b of Object.keys(SAVINGS_BALANCE_BUCKETS) as SavingsBalanceBucketId[]) {
      for (const l of ["big_bank", "hysa", "mix", "not_sure"] as SavingsLocationId[]) {
        allResults.push(calculateSavingsLeak({ balanceBucket: b, location: l }, verifiedSet));
      }
    }
    for (const b of Object.keys(CREDIT_CARD_BALANCE_BUCKETS) as CreditCardBalanceBucketId[]) {
      for (const a of Object.keys(CREDIT_CARD_APR_BUCKETS) as CreditCardAprBucketId[]) {
        allResults.push(calculateCreditCardLeak({ balanceBucket: b, aprBucket: a }, verifiedSet));
      }
    }
    for (const b of Object.keys(MORTGAGE_BALANCE_BUCKETS) as MortgageBalanceBucketId[]) {
      for (const r of Object.keys(MORTGAGE_RATE_BUCKETS) as MortgageRateBucketId[]) {
        allResults.push(calculateMortgageLeak({ balanceBucket: b, rateBucket: r }, verifiedSet));
      }
    }
    for (const b of Object.keys(AUTO_BALANCE_BUCKETS) as AutoBalanceBucketId[]) {
      for (const a of Object.keys(AUTO_APR_BUCKETS) as AutoAprBucketId[]) {
        allResults.push(calculateAutoLeak({ balanceBucket: b, aprBucket: a }, verifiedSet));
      }
    }
    for (const b of Object.keys(HELOC_BALANCE_BUCKETS) as HelocBalanceBucketId[]) {
      for (const r of Object.keys(HELOC_RATE_BUCKETS) as HelocRateBucketId[]) {
        allResults.push(calculateHelocLeak({ balanceBucket: b, rateBucket: r }, verifiedSet));
      }
    }
    for (const b of Object.keys(STUDENT_LOAN_BALANCE_BUCKETS) as StudentLoanBalanceBucketId[]) {
      for (const t of ["federal", "private", "both_or_not_sure"] as StudentLoanTypeId[]) {
        for (const a of Object.keys(STUDENT_LOAN_APR_BUCKETS) as StudentLoanAprBucketId[]) {
          allResults.push(
            calculateStudentLoanLeak(
              { balanceBucket: b, loanType: t, aprBucket: a },
              verifiedSet
            )
          );
        }
      }
    }
    for (const y of ["under_1", "1_2", "3_4", "5_plus"] as InsuranceShoppedBucketId[]) {
      for (const m of Object.keys(INSURANCE_MONTHLY_BUCKETS) as InsuranceMonthlyBucketId[]) {
        allResults.push(
          calculateInsuranceLeak(
            { yearsSinceShopped: y, monthlySpendBucket: m },
            verifiedSet
          )
        );
      }
    }
    for (const lines of Object.keys(WIRELESS_LINE_COUNTS) as WirelessLinesBucketId[]) {
      for (const cell of Object.keys(WIRELESS_MONTHLY_BUCKETS) as WirelessMonthlyBucketId[]) {
        for (const net of Object.keys(INTERNET_MONTHLY_BUCKETS) as InternetMonthlyBucketId[]) {
          allResults.push(
            calculateWirelessInternetLeak(
              { lines, cellMonthlyBucket: cell, internetMonthlyBucket: net },
              verifiedSet
            )
          );
        }
      }
    }
    for (const c of Object.keys(SUBSCRIPTION_CUT_COUNTS) as SubscriptionCountBucketId[]) {
      allResults.push(calculateSubscriptionsLeak({ countBucket: c }, verifiedSet));
    }

    const validIds = new Set<BenchmarkId>(Object.keys(BENCHMARKS) as BenchmarkId[]);
    for (const res of allResults) {
      expect(res.low).toBeGreaterThanOrEqual(0);
      expect(res.high).toBeGreaterThanOrEqual(res.low);
      for (const id of res.benchmarkIds) {
        expect(validIds.has(id)).toBe(true);
      }
    }
  });

  it("evaluates only triaged loan/savings modules plus always-on bills", () => {
    const results = calculateAllLeaks({
      triage: ["savings"],
      savings: { balanceBucket: "30k_60k", location: "big_bank" },
      insurance: { yearsSinceShopped: "under_1", monthlySpendBucket: "150_250" },
      wirelessInternet: {
        lines: "2",
        cellMonthlyBucket: "60_110",
        internetMonthlyBucket: "55_80",
      },
      subscriptions: { countBucket: "0_3" },
    });
    expect(results.map((r) => r.id)).toEqual([
      "savings",
      "insurance",
      "wireless_internet",
      "subscriptions",
    ]);
  });
});
