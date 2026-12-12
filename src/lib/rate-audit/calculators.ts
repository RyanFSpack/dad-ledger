import { BENCHMARKS, type BenchmarkId } from "@/data/benchmarks";
import {
  AUTO_APR_BUCKETS,
  AUTO_BALANCE_BUCKETS,
  CREDIT_CARD_APR_BUCKETS,
  CREDIT_CARD_BALANCE_BUCKETS,
  HELOC_BALANCE_BUCKETS,
  HELOC_RATE_BUCKETS,
  INSURANCE_MONTHLY_BUCKETS,
  INSURANCE_SHOPPED_YEARS,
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
  calculateMonthlyPayment,
  clampNonNegative,
  formatPercent,
  formatUsd,
  formatUsdRange,
  normalizeRange,
} from "@/lib/rate-audit/math";
import type {
  AutoLoanInput,
  BenchmarkSet,
  CreditCardInput,
  HelocInput,
  HouseholdAuditInput,
  InsuranceInput,
  LeakCategory,
  LeakModuleId,
  LeakResult,
  MortgageInput,
  NumericRange,
  SavingsInput,
  StudentLoanInput,
  SubscriptionsInput,
  WirelessInternetInput,
} from "@/lib/rate-audit/types";

function getVerifiedNumber(
  benchmarks: BenchmarkSet,
  id: BenchmarkId
): number | null {
  const entry = benchmarks[id];
  if (!entry || !entry.verified || typeof entry.value !== "number") {
    return null;
  }
  return entry.value;
}

function getVerifiedRange(
  benchmarks: BenchmarkSet,
  id: BenchmarkId
): NumericRange | null {
  const entry = benchmarks[id];
  if (!entry || !entry.verified || entry.value === null) {
    return null;
  }
  if (typeof entry.value === "number") {
    return { low: entry.value, high: entry.value };
  }
  return entry.value;
}

function unverifiedResult(
  id: LeakModuleId,
  category: LeakCategory,
  benchmarkIds: BenchmarkId[],
  usedFallback: boolean,
  reason: string
): LeakResult {
  return {
    id,
    category,
    low: 0,
    high: 0,
    usedFallback,
    benchmarkIds,
    flags: {
      unverifiedBenchmark: true,
      excludedFromTotals: true,
    },
    mathSummary: reason,
  };
}

export function calculateSavingsLeak(
  input: SavingsInput,
  benchmarks: BenchmarkSet = BENCHMARKS
): LeakResult {
  const balance = SAVINGS_BALANCE_BUCKETS[input.balanceBucket].range!;
  const usedFallback = input.location === "not_sure";

  if (input.location === "hysa") {
    return {
      id: "savings",
      category: "rate_math",
      low: 0,
      high: 0,
      usedFallback: false,
      benchmarkIds: ["hysa_competitive_range"],
      flags: { locked_door: true },
      mathSummary:
        "Cash is already in a high-yield online bank — $0 estimated yield gap.",
    };
  }

  const hysa = getVerifiedRange(benchmarks, "hysa_competitive_range");
  const savingsAvg = getVerifiedNumber(benchmarks, "savings_national_avg");
  const benchmarkIds: BenchmarkId[] = [
    "hysa_competitive_range",
    "savings_national_avg",
  ];

  if (hysa === null || savingsAvg === null) {
    return unverifiedResult(
      "savings",
      "rate_math",
      benchmarkIds,
      usedFallback,
      "Savings benchmark is unverified; excluded from totals."
    );
  }

  const ratio = input.location === "mix" ? 0.5 : 1;
  const lowGap = clampNonNegative(hysa.low - savingsAvg);
  const highGap = clampNonNegative(hysa.high - savingsAvg);
  const range = normalizeRange(
    balance.low * ratio * lowGap,
    balance.high * ratio * highGap
  );

  return {
    id: "savings",
    category: "rate_math",
    low: range.low,
    high: range.high,
    usedFallback,
    benchmarkIds,
    flags: range.high > 0 ? { open_window: true } : { locked_door: true },
    mathSummary: `${formatUsdRange(balance.low * ratio, balance.high * ratio)} × (${formatPercent(hysa.low)}–${formatPercent(hysa.high)} HYSA est. minus ${formatPercent(savingsAvg)} national avg) = ${formatUsdRange(range.low, range.high)}/yr (interest is taxable).`,
  };
}

export function calculateCreditCardLeak(
  input: CreditCardInput,
  benchmarks: BenchmarkSet = BENCHMARKS
): LeakResult {
  if (input.balanceBucket === "0") {
    return {
      id: "credit_cards",
      category: "rate_math",
      low: 0,
      high: 0,
      usedFallback: false,
      benchmarkIds: [],
      flags: { locked_door: true },
      mathSummary: "Paid in full ($0 carried balance) — $0 credit card interest leak.",
    };
  }

  const balance = CREDIT_CARD_BALANCE_BUCKETS[input.balanceBucket].range!;
  const usedFallback = input.aprBucket === "not_sure";
  const benchmarkIds: BenchmarkId[] = usedFallback ? ["credit_card_avg_apr"] : [];

  let aprRange: NumericRange;
  if (usedFallback) {
    const avgApr = getVerifiedNumber(benchmarks, "credit_card_avg_apr");
    if (avgApr === null) {
      return unverifiedResult(
        "credit_cards",
        "rate_math",
        benchmarkIds,
        true,
        "Credit card average APR benchmark is unverified; excluded from totals."
      );
    }
    aprRange = { low: avgApr, high: avgApr };
  } else {
    aprRange = CREDIT_CARD_APR_BUCKETS[input.aprBucket].range!;
  }

  const low = clampNonNegative(balance.low * (aprRange.low - 0.05));
  const high = clampNonNegative(balance.high * (aprRange.high - 0.03));
  const range = normalizeRange(low, high);

  return {
    id: "credit_cards",
    category: "rate_math",
    low: range.low,
    high: range.high,
    usedFallback,
    benchmarkIds,
    flags: range.high > 0 ? { open_window: true } : { locked_door: true },
    mathSummary: `12-mo 0% transfer net of 3%–5% fee on ${formatUsdRange(balance.low, balance.high)} at ${formatPercent(aprRange.low)}–${formatPercent(aprRange.high)} = ${formatUsdRange(range.low, range.high)}/yr.`,
  };
}

export function calculateMortgageLeak(
  input: MortgageInput,
  benchmarks: BenchmarkSet = BENCHMARKS
): LeakResult {
  const benchmarkIds: BenchmarkId[] = ["mortgage_30yr_fixed"];

  if (input.rateBucket === "arm_or_not_sure") {
    return {
      id: "mortgage",
      category: "rate_math",
      low: 0,
      high: 0,
      usedFallback: true,
      benchmarkIds,
      flags: { priority_risk_alert: true, open_window: true },
      mathSummary:
        "ARM or unknown mortgage rate — Priority Risk Alert (verify fixed vs. adjustable terms; no dollar leak invented).",
    };
  }

  const pmms = getVerifiedNumber(benchmarks, "mortgage_30yr_fixed");
  if (pmms === null) {
    return unverifiedResult(
      "mortgage",
      "rate_math",
      benchmarkIds,
      false,
      "30-year fixed mortgage benchmark is unverified; excluded from totals."
    );
  }

  const balance = MORTGAGE_BALANCE_BUCKETS[input.balanceBucket].range!;
  const rateBucketDef = MORTGAGE_RATE_BUCKETS[input.rateBucket];
  const rate = rateBucketDef.range!;
  const threshold = pmms + 0.0075;
  const comparisonRate = rateBucketDef.isOpenEndedTop
    ? rate.high
    : (rate.low + rate.high) / 2;
  const straddlesThreshold = rate.low < threshold && rate.high >= threshold;

  if (comparisonRate < threshold && !straddlesThreshold) {
    return {
      id: "mortgage",
      category: "rate_math",
      low: 0,
      high: 0,
      usedFallback: false,
      benchmarkIds,
      flags: { locked_door: true },
      mathSummary: `Rate (${formatPercent(rate.low)}–${formatPercent(rate.high)}) is below PMMS + 0.75% (${formatPercent(threshold)}) — Locked Door Verified ($0 leak).`,
    };
  }

  const n = 300;
  const lowPaymentDiff =
    calculateMonthlyPayment(balance.low, rate.low, n) -
    calculateMonthlyPayment(balance.low, pmms, n);
  const highPaymentDiff =
    calculateMonthlyPayment(balance.high, rate.high, n) -
    calculateMonthlyPayment(balance.high, pmms, n);

  const lowNet = clampNonNegative(12 * lowPaymentDiff - (balance.low * 0.03) / 3);
  const highNet = clampNonNegative(12 * highPaymentDiff - (balance.high * 0.02) / 5);
  const range = normalizeRange(lowNet, highNet);

  return {
    id: "mortgage",
    category: "rate_math",
    low: range.low,
    high: range.high,
    usedFallback: false,
    benchmarkIds,
    flags:
      range.high > 0
        ? straddlesThreshold
          ? { open_window: true, worthALook: true }
          : { open_window: true }
        : { locked_door: true },
    mathSummary: `Same-term (n=300 mo) refi from ${formatPercent(rate.low)}–${formatPercent(rate.high)} to ${formatPercent(pmms)} PMMS minus 2%–3% closing costs over 3–5 yrs = ${formatUsdRange(range.low, range.high)}/yr.`,
  };
}

export function calculateAutoLeak(
  input: AutoLoanInput,
  benchmarks: BenchmarkSet = BENCHMARKS
): LeakResult {
  const benchmarkIds: BenchmarkId[] = ["auto_loan_60mo_avg"];
  const autoAvg = getVerifiedNumber(benchmarks, "auto_loan_60mo_avg");
  const usedFallback = input.aprBucket === "not_sure";

  if (autoAvg === null) {
    return unverifiedResult(
      "auto",
      "rate_math",
      benchmarkIds,
      usedFallback,
      "Auto loan benchmark is unverified; excluded from totals."
    );
  }

  const balance = AUTO_BALANCE_BUCKETS[input.balanceBucket].range!;
  const aprRange = usedFallback
    ? { low: autoAvg, high: autoAvg }
    : AUTO_APR_BUCKETS[input.aprBucket].range!;

  if (aprRange.low <= autoAvg + 0.01) {
    return {
      id: "auto",
      category: "rate_math",
      low: 0,
      high: 0,
      usedFallback,
      benchmarkIds,
      flags: { locked_door: true },
      mathSummary: `Auto APR (${formatPercent(aprRange.low)}–${formatPercent(aprRange.high)}) is within 1.00% of Fed G.19 60-mo avg (${formatPercent(autoAvg)}) — $0 leak.`,
    };
  }

  const n = 48;
  const low =
    12 *
    clampNonNegative(
      calculateMonthlyPayment(balance.low, aprRange.low, n) -
        calculateMonthlyPayment(balance.low, autoAvg, n)
    );
  const high =
    12 *
    clampNonNegative(
      calculateMonthlyPayment(balance.high, aprRange.high, n) -
        calculateMonthlyPayment(balance.high, autoAvg, n)
    );
  const range = normalizeRange(low, high);

  return {
    id: "auto",
    category: "rate_math",
    low: range.low,
    high: range.high,
    usedFallback,
    benchmarkIds,
    flags: range.high > 0 ? { open_window: true } : { locked_door: true },
    mathSummary: `48-mo remaining term refi from ${formatPercent(aprRange.low)}–${formatPercent(aprRange.high)} to ${formatPercent(autoAvg)} Fed G.19 avg = ${formatUsdRange(range.low, range.high)}/yr.`,
  };
}

export function calculateHelocLeak(
  input: HelocInput,
  benchmarks: BenchmarkSet = BENCHMARKS
): LeakResult {
  const benchmarkIds: BenchmarkId[] = ["bank_prime_rate"];
  const prime = getVerifiedNumber(benchmarks, "bank_prime_rate");
  const usedFallback = input.rateBucket === "not_sure";

  if (prime === null) {
    return unverifiedResult(
      "heloc",
      "rate_math",
      benchmarkIds,
      usedFallback,
      "Bank prime rate benchmark is unverified; excluded from totals."
    );
  }

  const balance = HELOC_BALANCE_BUCKETS[input.balanceBucket].range!;
  const rateRange = usedFallback
    ? { low: prime + 0.005, high: prime + 0.005 }
    : HELOC_RATE_BUCKETS[input.rateBucket].range!;

  const target = prime + 0.0025;
  const low = balance.low * clampNonNegative(rateRange.low - target);
  const high = balance.high * clampNonNegative(rateRange.high - target);
  const range = normalizeRange(low, high);

  const sensitivityRange = normalizeRange(
    balance.low * 0.0025,
    balance.high * 0.0025
  );

  return {
    id: "heloc",
    category: "rate_math",
    low: range.low,
    high: range.high,
    usedFallback,
    benchmarkIds,
    flags: { open_window: true },
    mathSummary: `${formatUsdRange(balance.low, balance.high)} × (${formatPercent(rateRange.low)}–${formatPercent(rateRange.high)} minus Prime+0.25% ${formatPercent(target)}) = ${formatUsdRange(range.low, range.high)}/yr.`,
    extraNotes: [
      `Fed Hike Sensitivity: Every +0.25% Fed hike adds ~${formatUsdRange(sensitivityRange.low, sensitivityRange.high)}/yr to this balance.`,
    ],
  };
}

export function calculateStudentLoanLeak(
  input: StudentLoanInput,
  benchmarks: BenchmarkSet = BENCHMARKS
): LeakResult {
  const balance = STUDENT_LOAN_BALANCE_BUCKETS[input.balanceBucket].range!;
  const usedFallback = input.aprBucket === "not_sure";

  if (input.loanType === "federal" || input.loanType === "both_or_not_sure") {
    const benchmarkIds: BenchmarkId[] = usedFallback
      ? ["student_loan_federal_undergrad", "student_loan_federal_grad"]
      : [];

    if (usedFallback) {
      const undergrad = getVerifiedNumber(
        benchmarks,
        "student_loan_federal_undergrad"
      );
      const grad = getVerifiedNumber(benchmarks, "student_loan_federal_grad");
      if (undergrad === null || grad === null) {
        return unverifiedResult(
          "student_loans",
          "rate_math",
          benchmarkIds,
          true,
          "Federal student loan benchmark is unverified; excluded from totals."
        );
      }
    }

    const range = normalizeRange(balance.low * 0.0025, balance.high * 0.0025);
    return {
      id: "student_loans",
      category: "rate_math",
      low: range.low,
      high: range.high,
      usedFallback,
      benchmarkIds,
      flags: { federalProtectionWarning: true },
      mathSummary: `Safe 0.25% federal autopay discount on ${formatUsdRange(balance.low, balance.high)} = ${formatUsdRange(range.low, range.high)}/yr (preserves PSLF/IDR protections).`,
      extraNotes: [
        "Federal Protection Shield: Refinancing federal student loans into a private loan forfeits PSLF, IDR, and federal forbearance protections.",
      ],
    };
  }

  // Private student loans
  const benchmarkIds: BenchmarkId[] = ["student_loan_private_refi"];
  const privateRefi = getVerifiedNumber(benchmarks, "student_loan_private_refi");
  if (privateRefi === null) {
    return unverifiedResult(
      "student_loans",
      "rate_math",
      benchmarkIds,
      usedFallback,
      "Private student loan refinance benchmark is unverified; excluded from totals."
    );
  }

  const aprRange = usedFallback
    ? { low: privateRefi, high: privateRefi }
    : STUDENT_LOAN_APR_BUCKETS[input.aprBucket].range!;

  if (aprRange.low <= privateRefi + 0.01) {
    return {
      id: "student_loans",
      category: "rate_math",
      low: 0,
      high: 0,
      usedFallback,
      benchmarkIds,
      flags: { locked_door: true },
      mathSummary: `Private student loan APR is within 1.00% of refi benchmark (${formatPercent(privateRefi)}) — $0 leak.`,
    };
  }

  const range = normalizeRange(
    balance.low * clampNonNegative(aprRange.low - privateRefi),
    balance.high * clampNonNegative(aprRange.high - privateRefi)
  );

  return {
    id: "student_loans",
    category: "rate_math",
    low: range.low,
    high: range.high,
    usedFallback,
    benchmarkIds,
    flags: range.high > 0 ? { open_window: true } : { locked_door: true },
    mathSummary: `${formatUsdRange(balance.low, balance.high)} × (${formatPercent(aprRange.low)}–${formatPercent(aprRange.high)} minus ${formatPercent(privateRefi)}) = ${formatUsdRange(range.low, range.high)}/yr.`,
  };
}

export function calculateInsuranceLeak(
  input: InsuranceInput,
  benchmarks: BenchmarkSet = BENCHMARKS
): LeakResult {
  const years = INSURANCE_SHOPPED_YEARS[input.yearsSinceShopped];
  const usedFallback = input.monthlySpendBucket === "not_sure";
  const benchmarkIds: BenchmarkId[] = usedFallback
    ? ["insurance_switch_range", "household_auto_ins_avg"]
    : ["insurance_switch_range"];

  if (years < 2) {
    return {
      id: "insurance",
      category: "spend_gap",
      low: 0,
      high: 0,
      usedFallback,
      benchmarkIds: [],
      flags: { locked_door: true },
      mathSummary:
        "Insurance was shopped within the last 2 years — $0 loyalty-tax re-shopping gap.",
    };
  }

  const switchRange = getVerifiedRange(benchmarks, "insurance_switch_range");
  const autoInsAvg = usedFallback
    ? getVerifiedNumber(benchmarks, "household_auto_ins_avg")
    : null;

  if (switchRange === null || (usedFallback && autoInsAvg === null)) {
    return unverifiedResult(
      "insurance",
      "spend_gap",
      benchmarkIds,
      usedFallback,
      "Insurance switching benchmark is unverified; excluded from totals."
    );
  }

  const annualSpend = usedFallback
    ? { low: autoInsAvg!, high: autoInsAvg! }
    : {
        low: INSURANCE_MONTHLY_BUCKETS[input.monthlySpendBucket].range!.low * 12,
        high:
          INSURANCE_MONTHLY_BUCKETS[input.monthlySpendBucket].range!.high * 12,
      };

  const range = normalizeRange(
    annualSpend.low * switchRange.low,
    annualSpend.high * switchRange.high
  );

  return {
    id: "insurance",
    category: "spend_gap",
    low: range.low,
    high: range.high,
    usedFallback,
    benchmarkIds,
    flags: range.high > 0 ? { open_window: true } : { locked_door: true },
    mathSummary: `${formatUsdRange(annualSpend.low, annualSpend.high)}/yr × ${formatPercent(switchRange.low, 0)}–${formatPercent(switchRange.high, 0)} switching range = ${formatUsdRange(range.low, range.high)}/yr.`,
  };
}

export function calculateWirelessInternetLeak(
  input: WirelessInternetInput,
  benchmarks: BenchmarkSet = BENCHMARKS
): LeakResult {
  const benchmarkIds: BenchmarkId[] = [
    "wireless_plan_benchmark",
    "broadband_benchmark",
  ];
  const wirelessBench = getVerifiedRange(benchmarks, "wireless_plan_benchmark");
  const broadbandBench = getVerifiedRange(benchmarks, "broadband_benchmark");

  if (wirelessBench === null || broadbandBench === null) {
    return unverifiedResult(
      "wireless_internet",
      "spend_gap",
      benchmarkIds,
      false,
      "Wireless or broadband benchmark is unverified; excluded from totals."
    );
  }

  const lines = WIRELESS_LINE_COUNTS[input.lines];
  const cell = WIRELESS_MONTHLY_BUCKETS[input.cellMonthlyBucket].range!;
  const internet = INTERNET_MONTHLY_BUCKETS[input.internetMonthlyBucket].range!;

  const wirelessLow =
    12 * clampNonNegative(cell.low - lines * wirelessBench.high);
  const wirelessHigh =
    12 * clampNonNegative(cell.high - lines * wirelessBench.low);
  const internetLow =
    12 * clampNonNegative(internet.low - broadbandBench.high);
  const internetHigh =
    12 * clampNonNegative(internet.high - broadbandBench.low);

  const range = normalizeRange(
    wirelessLow + internetLow,
    wirelessHigh + internetHigh
  );

  return {
    id: "wireless_internet",
    category: "spend_gap",
    low: range.low,
    high: range.high,
    usedFallback: false,
    benchmarkIds,
    flags: range.high > 0 ? { open_window: true } : { locked_door: true },
    mathSummary: `Wireless (${lines} lines vs ${formatUsdRange(wirelessBench.low, wirelessBench.high)}/line) + Internet (vs ${formatUsdRange(broadbandBench.low, broadbandBench.high)}/mo) = ${formatUsdRange(range.low, range.high)}/yr.`,
  };
}

export function calculateSubscriptionsLeak(
  input: SubscriptionsInput,
  benchmarks: BenchmarkSet = BENCHMARKS
): LeakResult {
  const subMeta = SUBSCRIPTION_CUT_COUNTS[input.countBucket];
  const usedFallback = Boolean(subMeta.isFallback);

  if (input.countBucket === "0_3") {
    return {
      id: "subscriptions",
      category: "spend_gap",
      low: 0,
      high: 0,
      usedFallback: false,
      benchmarkIds: [],
      flags: { locked_door: true },
      mathSummary: "0–3 recurring subscriptions — $0 estimated subscription bloat.",
    };
  }

  const benchmarkIds: BenchmarkId[] = ["subscription_unit_cost"];
  const unitCost = getVerifiedRange(benchmarks, "subscription_unit_cost");
  if (unitCost === null) {
    return unverifiedResult(
      "subscriptions",
      "spend_gap",
      benchmarkIds,
      usedFallback,
      "Subscription unit cost benchmark is unverified; excluded from totals."
    );
  }

  const range = normalizeRange(
    12 * subMeta.cutsRange.low * unitCost.low,
    12 * subMeta.cutsRange.high * unitCost.high
  );

  return {
    id: "subscriptions",
    category: "spend_gap",
    low: range.low,
    high: range.high,
    usedFallback,
    benchmarkIds,
    flags: range.high > 0 ? { open_window: true } : { locked_door: true },
    mathSummary: `12 × (${subMeta.cutsRange.low}–${subMeta.cutsRange.high} unused services × ${formatUsd(unitCost.low)}–${formatUsd(unitCost.high)}/mo) = ${formatUsdRange(range.low, range.high)}/yr.`,
  };
}

export function calculateAllLeaks(
  input: HouseholdAuditInput,
  benchmarks: BenchmarkSet = BENCHMARKS
): LeakResult[] {
  const results: LeakResult[] = [];
  const selected = new Set(input.triage);

  if (selected.has("savings") && input.savings) {
    results.push(calculateSavingsLeak(input.savings, benchmarks));
  }
  if (selected.has("credit_cards") && input.creditCards) {
    results.push(calculateCreditCardLeak(input.creditCards, benchmarks));
  }
  if (selected.has("mortgage") && input.mortgage) {
    results.push(calculateMortgageLeak(input.mortgage, benchmarks));
  }
  if (selected.has("auto") && input.auto) {
    results.push(calculateAutoLeak(input.auto, benchmarks));
  }
  if (selected.has("heloc") && input.heloc) {
    results.push(calculateHelocLeak(input.heloc, benchmarks));
  }
  if (selected.has("student_loans") && input.studentLoans) {
    results.push(calculateStudentLoanLeak(input.studentLoans, benchmarks));
  }

  // Bills (Step 3) always evaluate
  results.push(calculateInsuranceLeak(input.insurance, benchmarks));
  results.push(calculateWirelessInternetLeak(input.wirelessInternet, benchmarks));
  results.push(calculateSubscriptionsLeak(input.subscriptions, benchmarks));

  return results;
}
