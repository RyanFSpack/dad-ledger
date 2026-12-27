export const COMPOUNDING_CLOCK_PATH = "/tools/compounding-clock";

export const CLOCK_AGE_MIN = 0;
export const CLOCK_AGE_MAX = 18;
export const CLOCK_MONTHLY_MIN = 0;
export const CLOCK_MONTHLY_MAX = 500;
export const CLOCK_MONTHLY_STEP = 25;
export const CLOCK_SEED_AMOUNT = 1_000;
export const CLOCK_CONTRIBUTION_END_AGE = 18;
export const CLOCK_WAIT_YEARS = 5;
export const CLOCK_DEFAULT_AGE = 0;
export const CLOCK_DEFAULT_MONTHLY = 100;
export const CLOCK_DEFAULT_SEED_ON = true;
export const CLOCK_DEFAULT_RATE_ID = "7-real" as const;
export const CLOCK_NAME_MAX_LENGTH = 20;
export const CLOCK_DEFAULT_RECEIPT_NAME = "My Kid";
export const CLOCK_DEFAULT_REAL_LIFE_NAME = "your kid";

export const CLOCK_MILESTONE_AGES = [18, 30, 65] as const;
export type ClockMilestoneAge = (typeof CLOCK_MILESTONE_AGES)[number];

export const CLOCK_RATE_PRESETS = [
  {
    id: "5-real",
    annualRate: 0.05,
    label: "5% Conservative (real)",
    receiptLabel: "5% real",
    kind: "real",
  },
  {
    id: "7-real",
    annualRate: 0.07,
    label: "7% Base (real)",
    receiptLabel: "7% real",
    kind: "real",
  },
  {
    id: "10-nominal",
    annualRate: 0.1,
    label: "10% Historical nominal",
    receiptLabel: "10% nominal",
    kind: "nominal",
  },
] as const;

export type ClockRateId = (typeof CLOCK_RATE_PRESETS)[number]["id"];

export const CLOCK_SQUARE_VALUES = [1_000, 5_000, 10_000] as const;
export type ClockSquareValue = (typeof CLOCK_SQUARE_VALUES)[number];

export const CLOCK_SQUARE_MIN_PX = 6;
export const CLOCK_SQUARE_GAP_PX = 2;
export const CLOCK_MOBILE_WIDTH_PX = 375;

export const OPENING_CONTRAST = {
  principal: 1_000,
  annualRate: 0.07,
  birthYears: 65,
  delayedStartAge: 25,
  delayedYears: 40,
} as const;

export const REAL_LIFE_MILESTONES = [
  {
    id: "tuition",
    cutoff: 40_000,
    cutoffLabel: "$40k+",
    phrase: "A state college tuition buffer",
  },
  {
    id: "home",
    cutoff: 100_000,
    cutoffLabel: "$100k+",
    phrase: "A 20% first-home down payment",
  },
  {
    id: "retire-500",
    cutoff: 500_000,
    cutoffLabel: "$500k+",
    phrase: "An early retirement cushion",
  },
  {
    id: "retire-1m",
    cutoff: 1_000_000,
    cutoffLabel: "$1M+",
    phrase: "An early retirement cushion",
  },
] as const;

export type ClockInputs = {
  startAge: number;
  monthly: number;
  seedOn: boolean;
  rateId: ClockRateId;
};

export type ClockProjection = {
  startAge: number;
  targetAge: number;
  monthly: number;
  seedOn: boolean;
  annualRate: number;
  monthlyRate: number;
  contributionMonths: number;
  totalMonths: number;
  principal: number;
  growth: number;
  balance: number;
};

export type ClockSnapshot = {
  inputs: ClockInputs;
  at18: ClockProjection;
  at30: ClockProjection;
  at65: ClockProjection;
  birthAt65: ClockProjection;
  delayedFiveYearsAt65: ClockProjection;
  waitFromBirthAt65: number;
  costOfWaitingFiveYears: number;
  delayedStartAge: number;
};

function finiteOrZero(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function clampClockAge(value: number): number {
  const rounded = Math.round(finiteOrZero(value));
  return Math.min(Math.max(rounded, CLOCK_AGE_MIN), CLOCK_AGE_MAX);
}

export function clampClockMonthly(value: number): number {
  const clamped = Math.min(
    Math.max(finiteOrZero(value), CLOCK_MONTHLY_MIN),
    CLOCK_MONTHLY_MAX,
  );
  return Math.round(clamped / CLOCK_MONTHLY_STEP) * CLOCK_MONTHLY_STEP;
}

export function parseClockRateId(value: string | null | undefined): ClockRateId {
  const match = CLOCK_RATE_PRESETS.find((preset) => preset.id === value);
  return match?.id ?? CLOCK_DEFAULT_RATE_ID;
}

export function clockRatePreset(rateId: ClockRateId) {
  const match = CLOCK_RATE_PRESETS.find((preset) => preset.id === rateId);
  return match ?? CLOCK_RATE_PRESETS[1];
}

export function parseClockSearchParams(params: {
  age?: string | string[] | undefined;
  monthly?: string | string[] | undefined;
}): Pick<ClockInputs, "startAge" | "monthly"> {
  const ageRaw = Array.isArray(params.age) ? params.age[0] : params.age;
  const monthlyRaw = Array.isArray(params.monthly)
    ? params.monthly[0]
    : params.monthly;

  return {
    startAge:
      ageRaw === undefined || ageRaw.trim() === ""
        ? CLOCK_DEFAULT_AGE
        : clampClockAge(Number(ageRaw)),
    monthly:
      monthlyRaw === undefined || monthlyRaw.trim() === ""
        ? CLOCK_DEFAULT_MONTHLY
        : clampClockMonthly(Number(monthlyRaw)),
  };
}

export function monthlyRateFromAnnual(annualRate: number): number {
  return finiteOrZero(annualRate) / 12;
}

export function annualCompound(
  principal: number,
  annualRate: number,
  years: number,
): number {
  const safeYears = Math.max(0, finiteOrZero(years));
  return finiteOrZero(principal) * (1 + finiteOrZero(annualRate)) ** safeYears;
}

export const HERO_START_AGE_MIN = 0;
export const HERO_START_AGE_MAX = 25;
export const HERO_START_AGE_DEFAULT = 25;
export const HERO_TARGET_AGE = 65;

export function clampHeroStartAge(value: number): number {
  const rounded = Math.round(finiteOrZero(value));
  return Math.min(Math.max(rounded, HERO_START_AGE_MIN), HERO_START_AGE_MAX);
}

export function openingContrast() {
  const birthBalance = annualCompound(
    OPENING_CONTRAST.principal,
    OPENING_CONTRAST.annualRate,
    OPENING_CONTRAST.birthYears,
  );
  const delayedBalance = annualCompound(
    OPENING_CONTRAST.principal,
    OPENING_CONTRAST.annualRate,
    OPENING_CONTRAST.delayedYears,
  );
  const ratio = delayedBalance === 0 ? 0 : birthBalance / delayedBalance;

  return {
    birthBalance,
    delayedBalance,
    birthDisplay: Math.round(birthBalance),
    delayedDisplay: Math.round(delayedBalance),
    ratio,
    ratioDisplay: Math.round(ratio * 10) / 10,
  };
}

export function contrastForStartAge(startAge: number) {
  const age = clampHeroStartAge(startAge);
  const birth = openingContrast();
  const years = Math.max(0, HERO_TARGET_AGE - age);
  const delayedBalance = annualCompound(
    OPENING_CONTRAST.principal,
    OPENING_CONTRAST.annualRate,
    years,
  );
  const ratio = delayedBalance === 0 ? 0 : birth.birthBalance / delayedBalance;

  return {
    startAge: age,
    years,
    birthBalance: birth.birthBalance,
    delayedBalance,
    birthDisplay: birth.birthDisplay,
    delayedDisplay: Math.round(delayedBalance),
    ratio,
    ratioDisplay: Math.round(ratio * 10) / 10,
    barPercent:
      birth.birthBalance === 0
        ? 0
        : (delayedBalance / birth.birthBalance) * 100,
  };
}

export function contributionMonthsForStartAge(startAge: number): number {
  const start = Math.max(0, finiteOrZero(startAge));
  return Math.max(0, CLOCK_CONTRIBUTION_END_AGE - start) * 12;
}

export function projectClockBalance({
  startAge,
  monthly,
  seedOn,
  annualRate,
  targetAge,
}: {
  startAge: number;
  monthly: number;
  seedOn: boolean;
  annualRate: number;
  targetAge: number;
}): ClockProjection {
  const start = Math.max(0, finiteOrZero(startAge));
  const target = Math.max(start, finiteOrZero(targetAge));
  const deposit = clampClockMonthly(monthly);
  const rate = finiteOrZero(annualRate);
  const monthlyRate = monthlyRateFromAnnual(rate);
  const contributionMonths = contributionMonthsForStartAge(start);
  const totalMonths = Math.round((target - start) * 12);
  const seed = seedOn ? CLOCK_SEED_AMOUNT : 0;

  let balance = seed;
  let principal = seed;

  for (let month = 0; month < totalMonths; month += 1) {
    balance *= 1 + monthlyRate;
    if (month < contributionMonths) {
      balance += deposit;
      principal += deposit;
    }
  }

  return {
    startAge: start,
    targetAge: target,
    monthly: deposit,
    seedOn,
    annualRate: rate,
    monthlyRate,
    contributionMonths,
    totalMonths,
    principal,
    growth: balance - principal,
    balance,
  };
}

export function defaultClockInputs(
  overrides: Partial<ClockInputs> = {},
): ClockInputs {
  return {
    startAge: clampClockAge(overrides.startAge ?? CLOCK_DEFAULT_AGE),
    monthly: clampClockMonthly(overrides.monthly ?? CLOCK_DEFAULT_MONTHLY),
    seedOn: overrides.seedOn ?? CLOCK_DEFAULT_SEED_ON,
    rateId: overrides.rateId ?? CLOCK_DEFAULT_RATE_ID,
  };
}

export function snapshotClock(inputs: ClockInputs): ClockSnapshot {
  const normalized = defaultClockInputs(inputs);
  const preset = clockRatePreset(normalized.rateId);
  const shared = {
    monthly: normalized.monthly,
    seedOn: normalized.seedOn,
    annualRate: preset.annualRate,
  };

  const at18 = projectClockBalance({
    ...shared,
    startAge: normalized.startAge,
    targetAge: 18,
  });
  const at30 = projectClockBalance({
    ...shared,
    startAge: normalized.startAge,
    targetAge: 30,
  });
  const at65 = projectClockBalance({
    ...shared,
    startAge: normalized.startAge,
    targetAge: 65,
  });
  const birthAt65 = projectClockBalance({
    ...shared,
    startAge: 0,
    targetAge: 65,
  });
  const delayedStartAge = normalized.startAge + CLOCK_WAIT_YEARS;
  const delayedFiveYearsAt65 = projectClockBalance({
    ...shared,
    startAge: delayedStartAge,
    targetAge: 65,
  });

  return {
    inputs: normalized,
    at18,
    at30,
    at65,
    birthAt65,
    delayedFiveYearsAt65,
    waitFromBirthAt65: Math.max(0, birthAt65.balance - at65.balance),
    costOfWaitingFiveYears: Math.max(
      0,
      at65.balance - delayedFiveYearsAt65.balance,
    ),
    delayedStartAge,
  };
}

export function projectionForMilestone(
  snapshot: ClockSnapshot,
  milestone: ClockMilestoneAge,
): ClockProjection {
  switch (milestone) {
    case 18:
      return snapshot.at18;
    case 30:
      return snapshot.at30;
    case 65:
      return snapshot.at65;
    default: {
      const exhaustive: never = milestone;
      return exhaustive;
    }
  }
}

export function growthSharePercent(projection: ClockProjection): number {
  if (projection.balance <= 0) {
    return 0;
  }
  return (projection.growth / projection.balance) * 100;
}

export function squaresForAmount(
  amount: number,
  squareValue: ClockSquareValue,
): number {
  if (amount <= 0 || squareValue <= 0) {
    return 0;
  }
  return Math.ceil(amount / squareValue);
}

export function preferredSquarePx(widthPx: number): number {
  if (widthPx <= 400) {
    return CLOCK_SQUARE_MIN_PX;
  }
  if (widthPx <= 768) {
    return 8;
  }
  return 12;
}

export function maxSquaresForWidth(
  widthPx: number,
  squarePx = CLOCK_SQUARE_MIN_PX,
  gapPx = CLOCK_SQUARE_GAP_PX,
): { columns: number; squarePx: number } {
  const usable = Math.max(0, widthPx);
  const columns = Math.max(
    1,
    Math.floor((usable + gapPx) / (squarePx + gapPx)),
  );
  const fittedSquare = Math.max(
    CLOCK_SQUARE_MIN_PX,
    Math.floor((usable - gapPx * (columns - 1)) / columns),
  );
  return { columns, squarePx: Math.max(squarePx, fittedSquare) };
}

export function chooseSquareValue({
  balance,
  widthPx,
  maxRows = 36,
}: {
  balance: number;
  widthPx: number;
  maxRows?: number;
}): ClockSquareValue {
  const { columns } = maxSquaresForWidth(widthPx, preferredSquarePx(widthPx));
  const capacity = columns * Math.max(1, maxRows);

  for (const value of CLOCK_SQUARE_VALUES) {
    if (squaresForAmount(balance, value) <= capacity) {
      return value;
    }
  }

  return CLOCK_SQUARE_VALUES[CLOCK_SQUARE_VALUES.length - 1];
}

export function realLifeMilestonesReached(balance: number) {
  return REAL_LIFE_MILESTONES.filter((milestone) => balance >= milestone.cutoff);
}

export function formatClockUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return Math.round(safe).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export function formatClockUsdCompact(amount: number): string {
  return formatClockUsd(amount);
}

export function formatSquareLegend(squareValue: ClockSquareValue): string {
  return `One square = ${formatClockUsd(squareValue)}`;
}

export function formatWaitPenaltyCallout({
  years,
  amount,
}: {
  years: number;
  amount: number;
}): string {
  if (years <= 0) {
    return "Starting at birth. No years lost to waiting.";
  }
  const money = formatClockUsd(amount);
  if (years === 1) {
    return `Waiting 1 year erases ${money} in illustrative compounding growth.`;
  }
  return `Waiting ${years} years erases ${money} in illustrative compounding growth.`;
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(finiteOrZero(totalSeconds)));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function sanitizeClockName(value: string): string {
  return value.replace(/\s+/g, " ").trim().slice(0, CLOCK_NAME_MAX_LENGTH);
}

export function receiptDisplayName(value: string): string {
  const cleaned = sanitizeClockName(value);
  return cleaned === "" ? CLOCK_DEFAULT_RECEIPT_NAME : cleaned;
}

export function realLifeDisplayName(value: string): string {
  const cleaned = sanitizeClockName(value);
  if (cleaned === "" || cleaned === CLOCK_DEFAULT_RECEIPT_NAME) {
    return CLOCK_DEFAULT_REAL_LIFE_NAME;
  }
  return cleaned;
}

export function formatReceiptDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function buildShareSummary({
  name,
  startAge,
  monthly,
  balance65,
}: {
  name: string;
  startAge: number;
  monthly: number;
  balance65: number;
}): string {
  const displayName = receiptDisplayName(name);
  return [
    `${displayName}'s compounding clock, set at age ${startAge}.`,
    `${formatClockUsd(monthly)}/mo through 18. Illustrative ${formatClockUsd(balance65)} at 65.`,
    "Same habit. More years. The clock does the heavy lifting.",
    "dadledger.com/tools/compounding-clock",
  ].join("\n");
}

export function auditCtaCopy(monthly: number): string {
  const amount = clampClockMonthly(monthly);
  if (amount <= 0) {
    return "Want to find money hiding in your current household bills so you can start this clock? Take the free 15-minute Rate & Bill Audit →";
  }
  return `Want to find that ${formatClockUsd(amount)}/mo hiding in your current household bills so you can fund this clock? Take the free 15-minute Rate & Bill Audit →`;
}

export function growthShareCopy(percent: number): string {
  const rounded = Math.round(Number.isFinite(percent) ? percent : 0);
  return `${rounded}% of this balance is compounding growth`;
}
