export const SAVINGS_YIELD_HORIZONS = [1, 5, 10, 18] as const;

export type SavingsYieldHorizon = (typeof SAVINGS_YIELD_HORIZONS)[number];

export const SAVINGS_YIELD_DEFAULTS = {
  balance: 10_000,
  currentApyPercent: 0.4,
  targetApyPercent: 4.25,
  monthlyContribution: 0,
  years: 10 as SavingsYieldHorizon,
} as const;

export type SavingsYieldInput = {
  balance: number;
  currentApyPercent: number;
  targetApyPercent: number;
  monthlyContribution: number;
  years: number;
};

export type SavingsPathResult = {
  endingBalance: number;
  totalDeposited: number;
  interestEarned: number;
};

export type SavingsYieldGapResult = {
  years: number;
  current: SavingsPathResult;
  target: SavingsPathResult;
  annualGap: number;
  horizonGap: number;
  currentApyPercent: number;
  targetApyPercent: number;
};

function finiteOrZero(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function clampSavingsBalance(value: number): number {
  return Math.min(Math.max(finiteOrZero(value), 0), 10_000_000);
}

export function clampApyPercent(value: number): number {
  return Math.min(Math.max(finiteOrZero(value), 0), 20);
}

export function clampMonthlyContribution(value: number): number {
  return Math.min(Math.max(finiteOrZero(value), 0), 50_000);
}

export function clampHorizonYears(value: number): SavingsYieldHorizon {
  const match = SAVINGS_YIELD_HORIZONS.find((years) => years === value);
  return match ?? SAVINGS_YIELD_DEFAULTS.years;
}

export function monthlyRateFromApyPercent(apyPercent: number): number {
  const apy = clampApyPercent(apyPercent) / 100;
  return Math.pow(1 + apy, 1 / 12) - 1;
}

export function projectSavingsPath({
  balance,
  apyPercent,
  monthlyContribution,
  years,
}: {
  balance: number;
  apyPercent: number;
  monthlyContribution: number;
  years: number;
}): SavingsPathResult {
  const start = clampSavingsBalance(balance);
  const monthly = clampMonthlyContribution(monthlyContribution);
  const horizon = Math.max(0, Math.round(finiteOrZero(years)));
  const months = horizon * 12;
  const rate = monthlyRateFromApyPercent(apyPercent);

  let ending = start;
  for (let month = 0; month < months; month += 1) {
    ending = ending * (1 + rate) + monthly;
  }

  const totalDeposited = start + monthly * months;
  return {
    endingBalance: ending,
    totalDeposited,
    interestEarned: ending - totalDeposited,
  };
}

export function calculateSavingsYieldGap(
  input: SavingsYieldInput,
): SavingsYieldGapResult {
  const years = clampHorizonYears(input.years);
  const currentApyPercent = clampApyPercent(input.currentApyPercent);
  const targetApyPercent = clampApyPercent(input.targetApyPercent);
  const shared = {
    balance: clampSavingsBalance(input.balance),
    monthlyContribution: clampMonthlyContribution(input.monthlyContribution),
  };

  const currentYear = projectSavingsPath({
    ...shared,
    apyPercent: currentApyPercent,
    years: 1,
  });
  const targetYear = projectSavingsPath({
    ...shared,
    apyPercent: targetApyPercent,
    years: 1,
  });
  const current = projectSavingsPath({
    ...shared,
    apyPercent: currentApyPercent,
    years,
  });
  const target = projectSavingsPath({
    ...shared,
    apyPercent: targetApyPercent,
    years,
  });

  return {
    years,
    current,
    target,
    annualGap: Math.max(0, targetYear.interestEarned - currentYear.interestEarned),
    horizonGap: Math.max(0, target.endingBalance - current.endingBalance),
    currentApyPercent,
    targetApyPercent,
  };
}

export function formatUsdExact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return safe.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatApyPercent(apyPercent: number): string {
  return `${clampApyPercent(apyPercent).toFixed(2)}%`;
}
