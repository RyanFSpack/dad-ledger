import {
  CYBERCAB_FLEET_PATH,
  CYBERCAB_FLEET_URL_VERSION,
  FLEET_BEYOND_GARAGE,
  FLEET_CANT_BREAK_EVEN,
  FLEET_CARD_HONESTY,
  FLEET_CARS_WONT_REPLACE,
  FLEET_DEFAULTS,
  FLEET_DESTINATION_FEE,
  FLEET_DISCLAIMER,
  FLEET_DOES_NOT_PAY_BACK,
  FLEET_EPA_KWH_PER_GALLON,
  FLEET_FIRST_BUYER_EXTRAS,
  FLEET_PAYBACK_20_YEARS,
  FLEET_PAYBACK_20_YEARS_STRIP,
  FLEET_LOAN_TERMS,
  FLEET_LOSING_MONEY,
  FLEET_NA_ZERO_DOWN,
  FLEET_PAYBACK_DISPLAY_MONTHS,
  FLEET_PRESETS,
  FLEET_RANGES,
  type FleetInputs,
  type FleetLoanTerm,
  type FleetOperatingInputs,
  type FleetPaycheckPeriod,
  type FleetPresetId,
  type FleetPurchaseMode,
  type FleetRideMode,
} from "@/data/cybercab-fleet";

export type { FleetInputs };

export type FleetMonthRow = {
  month: number;
  loanPayment: number;
  interest: number;
  principal: number;
  remainingBalance: number;
  operatingCashFlow: number;
  netCashFlow: number;
  cumulativeNetCashFlow: number;
  cumulativePosition: number;
};

export type FleetBreakEven = {
  paidMilesPerDay: number | null;
  farePerPaidMile: number | null;
  maxTeslaShare: number | null;
  contributionPerPaidMile: number;
  message: string | null;
};

export type FleetPaycheckResult = {
  carsNeeded: number | null;
  beyondGarage: boolean;
  message: string | null;
  meterRatio: number | null;
  meterLabel: string;
};

export type FleetSnapshot = {
  inputs: FleetInputs;
  purchaseCost: number;
  extraPurchaseCosts: number;
  destinationFee: number;
  upfrontCash: number;
  loanAmount: number;
  monthlyLoanPayment: number;
  fiveYearInterest: number;
  paidMilesPerDay: number;
  paidMilesYear: number;
  totalMilesYear: number;
  emptyMilesYear: number;
  electricityPerMile: number;
  perCar: {
    grossFares: number;
    teslaShare: number;
    ownerRevenue: number;
    subscription: number;
    insurance: number;
    electricity: number;
    cleaning: number;
    registration: number;
    otherCosts: number;
    loanPayments: number;
    operatingCosts: number;
    operatingCashFlow: number;
    netCashFlow: number;
  };
  fleet: {
    grossFares: number;
    teslaShare: number;
    ownerRevenue: number;
    operatingCosts: number;
    loanPayments: number;
    overhead: number;
    netCashFlow: number;
    taxReserve: number;
    afterTaxNet: number;
    headlineNet: number;
  };
  depreciation: {
    enabled: boolean;
    annualDepreciation: number;
    economicProfit: number;
  };
  payback: {
    fullCostMonths: number | null;
    fullCostLabel: string;
    beyondHorizon: boolean;
    upfrontCashMonths: number | null;
    upfrontCashLabel: string;
  };
  returns: {
    cashOnCash: number | null;
    cashOnCashLabel: string;
    cashYield: number;
    horizonRoi: number;
    horizonProfitOnUpfront: number | null;
    remainingValueUsed: number;
    remainingValueAssumedZero: boolean;
  };
  paycheck: FleetPaycheckResult;
  breakEven: FleetBreakEven;
  schedule: FleetMonthRow[];
  todayTermsNet: number;
};

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

export function clampNumber(value: number, min: number, max: number): number {
  const next = finiteOr(value, min);
  return Math.min(max, Math.max(min, next));
}

export function roundDisplay(value: number, digits = 0): number {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function dropFareBy25Percent(farePerPaidMile: number): number {
  return roundDisplay(farePerPaidMile * 0.75, 2);
}

export function formatFleetUsd(value: number, digits = 0): string {
  const rounded = roundDisplay(value, digits);
  const abs = Math.abs(rounded).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return rounded < 0 ? `−${abs}` : abs;
}

export function formatFleetPct(value: number, digits = 1): string {
  return `${roundDisplay(value * 100, digits)}%`;
}

export function kwhPerMile(mpge: number): number {
  const safe = Math.max(mpge, 1e-9);
  return FLEET_EPA_KWH_PER_GALLON / safe;
}

export function electricityCostPerMile(mpge: number, price: number): number {
  return kwhPerMile(mpge) * price;
}

export function monthlyLoanPayment(
  loan: number,
  apr: number,
  termMonths: number,
): number {
  if (loan <= 0 || termMonths <= 0) {
    return 0;
  }
  if (apr <= 0) {
    return loan / termMonths;
  }
  const r = apr / 12;
  return (loan * r) / (1 - (1 + r) ** -termMonths);
}

export function extraPurchaseCostsFromInputs(inputs: FleetInputs): number {
  return clampNumber(
    inputs.extraPurchaseCosts,
    FLEET_RANGES.extraPurchaseCosts.min,
    FLEET_RANGES.extraPurchaseCosts.max,
  );
}

export function destinationFeeFromInputs(inputs: FleetInputs): number {
  return inputs.includeDestinationFee ? FLEET_DESTINATION_FEE : 0;
}

export function rideMilesPerDayUncapped(inputs: FleetInputs): number {
  return (
    clampNumber(
      inputs.ridesPerDay,
      FLEET_RANGES.ridesPerDay.min,
      FLEET_RANGES.ridesPerDay.max,
    ) *
    clampNumber(
      inputs.milesPerRide,
      FLEET_RANGES.milesPerRide.min,
      FLEET_RANGES.milesPerRide.max,
    )
  );
}

export function paidMilesPerDayFromInputs(inputs: FleetInputs): number {
  if (inputs.rideMode === "rides") {
    return clampNumber(
      rideMilesPerDayUncapped(inputs),
      FLEET_RANGES.paidMilesPerDay.min,
      FLEET_RANGES.paidMilesPerDay.max,
    );
  }
  return clampNumber(
    inputs.paidMilesPerDay,
    FLEET_RANGES.paidMilesPerDay.min,
    FLEET_RANGES.paidMilesPerDay.max,
  );
}

export function operatingInputsFromFleet(
  inputs: FleetInputs,
): FleetOperatingInputs {
  return {
    paidMilesPerDay: paidMilesPerDayFromInputs(inputs),
    farePerPaidMile: inputs.farePerPaidMile,
    teslaShare: inputs.teslaShare,
    emptyShare: inputs.emptyShare,
    operatingDays: inputs.operatingDays,
    insuranceAnnual: inputs.insuranceAnnual,
    cleaningPerDay: inputs.cleaningPerDay,
  };
}

export function detectPreset(inputs: FleetInputs): FleetPresetId {
  const current = operatingInputsFromFleet(inputs);
  for (const id of ["conservative", "base", "optimistic"] as const) {
    const preset = FLEET_PRESETS[id];
    if (
      current.paidMilesPerDay === preset.paidMilesPerDay &&
      current.farePerPaidMile === preset.farePerPaidMile &&
      current.teslaShare === preset.teslaShare &&
      current.emptyShare === preset.emptyShare &&
      current.operatingDays === preset.operatingDays &&
      current.insuranceAnnual === preset.insuranceAnnual &&
      current.cleaningPerDay === preset.cleaningPerDay &&
      inputs.rideMode === "miles"
    ) {
      return id;
    }
  }
  return "custom";
}

export function applyPreset(
  inputs: FleetInputs,
  presetId: Exclude<FleetPresetId, "custom">,
): FleetInputs {
  const preset = FLEET_PRESETS[presetId];
  return sanitizeFleetInputs({
    ...inputs,
    rideMode: "miles",
    paidMilesPerDay: preset.paidMilesPerDay,
    farePerPaidMile: preset.farePerPaidMile,
    teslaShare: preset.teslaShare,
    emptyShare: preset.emptyShare,
    operatingDays: preset.operatingDays,
    insuranceAnnual: preset.insuranceAnnual,
    cleaningPerDay: preset.cleaningPerDay,
    preset: presetId,
  });
}

export function resetToEp32Base(): FleetInputs {
  return { ...FLEET_DEFAULTS };
}

function asLoanTerm(value: number): FleetLoanTerm {
  return (FLEET_LOAN_TERMS as readonly number[]).includes(value)
    ? (value as FleetLoanTerm)
    : FLEET_DEFAULTS.termMonths;
}

export function sanitizeFleetInputs(raw: Partial<FleetInputs>): FleetInputs {
  const merged: FleetInputs = { ...FLEET_DEFAULTS, ...raw };
  const purchaseMode: FleetPurchaseMode =
    merged.purchaseMode === "cash" ? "cash" : "financed";
  const rideMode: FleetRideMode = merged.rideMode === "rides" ? "rides" : "miles";
  const paycheckPeriod: FleetPaycheckPeriod =
    merged.paycheckPeriod === "month" ? "month" : "year";
  const remaining =
    merged.remainingValuePct === null || merged.remainingValuePct === undefined
      ? null
      : clampNumber(
          merged.remainingValuePct,
          FLEET_RANGES.remainingValuePct.min,
          FLEET_RANGES.remainingValuePct.max,
        );
  const paycheck =
    merged.paycheckAmount === null || merged.paycheckAmount === undefined
      ? null
      : clampNumber(
          merged.paycheckAmount,
          0,
          paycheckPeriod === "month"
            ? FLEET_RANGES.paycheckMonthly.max
            : FLEET_RANGES.paycheckMonthly.max * 12,
        );

  const next: FleetInputs = {
    cars: Math.round(
      clampNumber(merged.cars, FLEET_RANGES.cars.min, FLEET_RANGES.cars.max),
    ),
    price: clampNumber(
      merged.price,
      FLEET_RANGES.price.min,
      FLEET_RANGES.price.max,
    ),
    extraPurchaseCosts: clampNumber(
      merged.extraPurchaseCosts,
      FLEET_RANGES.extraPurchaseCosts.min,
      FLEET_RANGES.extraPurchaseCosts.max,
    ),
    includeDestinationFee: Boolean(
      merged.includeDestinationFee ??
        (merged as { destinationFeeOn?: boolean }).destinationFeeOn,
    ),
    purchaseMode,
    downPaymentPct: clampNumber(
      merged.downPaymentPct,
      FLEET_RANGES.downPaymentPct.min,
      FLEET_RANGES.downPaymentPct.max,
    ),
    apr: clampNumber(merged.apr, FLEET_RANGES.apr.min, FLEET_RANGES.apr.max),
    termMonths: asLoanTerm(merged.termMonths),
    rideMode,
    ridesPerDay: clampNumber(
      merged.ridesPerDay,
      FLEET_RANGES.ridesPerDay.min,
      FLEET_RANGES.ridesPerDay.max,
    ),
    milesPerRide: clampNumber(
      merged.milesPerRide,
      FLEET_RANGES.milesPerRide.min,
      FLEET_RANGES.milesPerRide.max,
    ),
    paidMilesPerDay: clampNumber(
      merged.paidMilesPerDay,
      FLEET_RANGES.paidMilesPerDay.min,
      FLEET_RANGES.paidMilesPerDay.max,
    ),
    farePerPaidMile: clampNumber(
      merged.farePerPaidMile,
      FLEET_RANGES.farePerPaidMile.min,
      FLEET_RANGES.farePerPaidMile.max,
    ),
    teslaShare: clampNumber(
      merged.teslaShare,
      FLEET_RANGES.teslaShare.min,
      FLEET_RANGES.teslaShare.max,
    ),
    emptyShare: clampNumber(
      merged.emptyShare,
      FLEET_RANGES.emptyShare.min,
      FLEET_RANGES.emptyShare.max,
    ),
    operatingDays: Math.round(
      clampNumber(
        merged.operatingDays,
        FLEET_RANGES.operatingDays.min,
        FLEET_RANGES.operatingDays.max,
      ),
    ),
    subscriptionMonthly: clampNumber(
      merged.subscriptionMonthly,
      FLEET_RANGES.subscriptionMonthly.min,
      FLEET_RANGES.subscriptionMonthly.max,
    ),
    insuranceAnnual: clampNumber(
      merged.insuranceAnnual,
      FLEET_RANGES.insuranceAnnual.min,
      FLEET_RANGES.insuranceAnnual.max,
    ),
    cleaningPerDay: clampNumber(
      merged.cleaningPerDay,
      FLEET_RANGES.cleaningPerDay.min,
      FLEET_RANGES.cleaningPerDay.max,
    ),
    electricityPrice: clampNumber(
      merged.electricityPrice,
      FLEET_RANGES.electricityPrice.min,
      FLEET_RANGES.electricityPrice.max,
    ),
    mpge: clampNumber(merged.mpge, FLEET_RANGES.mpge.min, FLEET_RANGES.mpge.max),
    registrationAnnual: clampNumber(
      merged.registrationAnnual,
      FLEET_RANGES.registrationAnnual.min,
      FLEET_RANGES.registrationAnnual.max,
    ),
    otherMonthly: clampNumber(
      merged.otherMonthly,
      FLEET_RANGES.otherMonthly.min,
      FLEET_RANGES.otherMonthly.max,
    ),
    overheadMonthly: clampNumber(
      merged.overheadMonthly,
      FLEET_RANGES.overheadMonthly.min,
      FLEET_RANGES.overheadMonthly.max,
    ),
    remainingValuePct: remaining,
    horizonYears: Math.round(
      clampNumber(
        merged.horizonYears,
        FLEET_RANGES.horizonYears.min,
        FLEET_RANGES.horizonYears.max,
      ),
    ),
    taxEnabled: Boolean(merged.taxEnabled),
    taxRate: clampNumber(
      merged.taxRate,
      FLEET_RANGES.taxRate.min,
      FLEET_RANGES.taxRate.max,
    ),
    paycheckAmount: paycheck,
    paycheckPeriod,
    includePaycheckInLink: Boolean(merged.includePaycheckInLink),
    preset: merged.preset,
  };

  next.preset = detectPreset(next);
  return next;
}

export function defaultFleetInputs(
  overrides: Partial<FleetInputs> = {},
): FleetInputs {
  return sanitizeFleetInputs({ ...FLEET_DEFAULTS, ...overrides });
}

function interpolatePayback(
  previous: number,
  current: number,
  month: number,
): number {
  const span = current - previous;
  if (span === 0) {
    return month;
  }
  const frac = (0 - previous) / span;
  return month - 1 + frac;
}

function safeRatio(numerator: number, denominator: number): number | null {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator)) {
    return null;
  }
  if (denominator === 0) {
    return null;
  }
  const value = numerator / denominator;
  return Number.isFinite(value) ? value : null;
}

export function buildLoanSchedule({
  loanAmount,
  apr,
  termMonths,
  months,
}: {
  loanAmount: number;
  apr: number;
  termMonths: number;
  months: number;
}): Array<{
  month: number;
  payment: number;
  interest: number;
  principal: number;
  remainingBalance: number;
}> {
  const payment = monthlyLoanPayment(loanAmount, apr, termMonths);
  const r = apr / 12;
  let balance = Math.max(0, loanAmount);
  const rows = [];
  for (let month = 1; month <= months; month += 1) {
    if (balance <= 1e-9 || month > termMonths) {
      rows.push({
        month,
        payment: 0,
        interest: 0,
        principal: 0,
        remainingBalance: 0,
      });
      balance = 0;
      continue;
    }
    const interest = apr <= 0 ? 0 : balance * r;
    const principal = Math.min(payment - interest, balance);
    const actualPayment = principal + interest;
    balance = Math.max(0, balance - principal);
    rows.push({
      month,
      payment: actualPayment,
      interest,
      principal,
      remainingBalance: balance,
    });
  }
  return rows;
}

function remainingValueAmount(inputs: FleetInputs, purchaseCost: number): number {
  if (inputs.remainingValuePct === null) {
    return 0;
  }
  return purchaseCost * inputs.remainingValuePct;
}

export type FleetAnnualEconomics = {
  extraPurchaseCosts: number;
  destinationFee: number;
  purchaseCost: number;
  financed: boolean;
  upfrontPerCar: number;
  loanPerCar: number;
  monthlyPayment: number;
  paidMilesPerDay: number;
  paidMilesYear: number;
  emptyShare: number;
  totalMilesYear: number;
  emptyMilesYear: number;
  elecPerMile: number;
  grossFares: number;
  teslaShareAmt: number;
  ownerRevenue: number;
  subscription: number;
  insurance: number;
  electricity: number;
  cleaning: number;
  registration: number;
  otherCosts: number;
  operatingCosts: number;
  operatingCashFlow: number;
  loanPaymentsYear: number;
  netCashFlow: number;
  cars: number;
  overheadYear: number;
  fleetNet: number;
  taxRate: number;
  taxReserve: number;
  afterTaxNet: number;
  headlineNet: number;
};

export function computeAnnualEconomics(
  inputs: FleetInputs,
): FleetAnnualEconomics {
  const extraPurchaseCosts = extraPurchaseCostsFromInputs(inputs);
  const destinationFee = destinationFeeFromInputs(inputs);
  const purchaseCost = inputs.price + extraPurchaseCosts + destinationFee;
  const financed = inputs.purchaseMode === "financed";
  const upfrontPerCar = financed
    ? purchaseCost * inputs.downPaymentPct
    : purchaseCost;
  const loanPerCar = financed ? purchaseCost - upfrontPerCar : 0;
  const monthlyPayment = monthlyLoanPayment(
    loanPerCar,
    inputs.apr,
    inputs.termMonths,
  );
  const paidMilesPerDay = paidMilesPerDayFromInputs(inputs);
  const paidMilesYear = paidMilesPerDay * inputs.operatingDays;
  const emptyShare = inputs.emptyShare;
  const totalMilesYear =
    emptyShare >= 1 ? paidMilesYear : paidMilesYear / (1 - emptyShare);
  const emptyMilesYear = Math.max(0, totalMilesYear - paidMilesYear);
  const elecPerMile = electricityCostPerMile(inputs.mpge, inputs.electricityPrice);
  const grossFares = paidMilesYear * inputs.farePerPaidMile;
  const teslaShareAmt = grossFares * inputs.teslaShare;
  const ownerRevenue = grossFares - teslaShareAmt;
  const subscription = inputs.subscriptionMonthly * 12;
  const insurance = inputs.insuranceAnnual;
  const electricity = totalMilesYear * elecPerMile;
  const cleaning = inputs.cleaningPerDay * inputs.operatingDays;
  const registration = inputs.registrationAnnual;
  const otherCosts = inputs.otherMonthly * 12;
  const operatingCosts =
    subscription + insurance + electricity + cleaning + registration + otherCosts;
  const operatingCashFlow = ownerRevenue - operatingCosts;
  const loanPaymentsYear = monthlyPayment * 12;
  const netCashFlow = operatingCashFlow - loanPaymentsYear;
  const cars = inputs.cars;
  const overheadYear = inputs.overheadMonthly * 12;
  const fleetNet = cars * netCashFlow - overheadYear;
  const taxRate =
    inputs.taxEnabled && inputs.taxRate < 1 ? inputs.taxRate : 0;
  const taxReserve = inputs.taxEnabled ? Math.max(0, fleetNet) * taxRate : 0;
  const afterTaxNet = fleetNet - taxReserve;
  const headlineNet = inputs.taxEnabled ? afterTaxNet : fleetNet;
  return {
    extraPurchaseCosts,
    destinationFee,
    purchaseCost,
    financed,
    upfrontPerCar,
    loanPerCar,
    monthlyPayment,
    paidMilesPerDay,
    paidMilesYear,
    emptyShare,
    totalMilesYear,
    emptyMilesYear,
    elecPerMile,
    grossFares,
    teslaShareAmt,
    ownerRevenue,
    subscription,
    insurance,
    electricity,
    cleaning,
    registration,
    otherCosts,
    operatingCosts,
    operatingCashFlow,
    loanPaymentsYear,
    netCashFlow,
    cars,
    overheadYear,
    fleetNet,
    taxRate,
    taxReserve,
    afterTaxNet,
    headlineNet,
  };
}

export function snapshotFleet(raw: Partial<FleetInputs> = {}): FleetSnapshot {
  const inputs = sanitizeFleetInputs(raw);
  const annual = computeAnnualEconomics(inputs);
  const extraPurchaseCosts = annual.extraPurchaseCosts;
  const destinationFee = annual.destinationFee;
  const purchaseCost = annual.purchaseCost;
  const upfrontPerCar = annual.upfrontPerCar;
  const loanPerCar = annual.loanPerCar;
  const monthlyPayment = annual.monthlyPayment;
  const paidMilesPerDay = annual.paidMilesPerDay;
  const paidMilesYear = annual.paidMilesYear;
  const totalMilesYear = annual.totalMilesYear;
  const emptyMilesYear = annual.emptyMilesYear;
  const elecPerMile = annual.elecPerMile;
  const grossFares = annual.grossFares;
  const teslaShareAmt = annual.teslaShareAmt;
  const ownerRevenue = annual.ownerRevenue;
  const subscription = annual.subscription;
  const insurance = annual.insurance;
  const electricity = annual.electricity;
  const cleaning = annual.cleaning;
  const registration = annual.registration;
  const otherCosts = annual.otherCosts;
  const operatingCosts = annual.operatingCosts;
  const operatingCashFlow = annual.operatingCashFlow;
  const loanPaymentsYear = annual.loanPaymentsYear;
  const netCashFlow = annual.netCashFlow;
  const cars = annual.cars;
  const overheadYear = annual.overheadYear;
  const fleetNet = annual.fleetNet;
  const taxRate = annual.taxRate;
  const taxReserve = annual.taxReserve;
  const afterTaxNet = annual.afterTaxNet;
  const headlineNet = annual.headlineNet;

  const horizonMonths = inputs.horizonYears * 12;
  const scheduleMonths = Math.max(horizonMonths, FLEET_PAYBACK_DISPLAY_MONTHS);
  const loanRows = buildLoanSchedule({
    loanAmount: loanPerCar * cars,
    apr: inputs.apr,
    termMonths: inputs.termMonths,
    months: scheduleMonths,
  });
  const monthlyOperating = (cars * operatingCashFlow) / 12;
  const upfrontCash = upfrontPerCar * cars;
  let cumulativeNet = 0;
  const schedule: FleetMonthRow[] = [
    {
      month: 0,
      loanPayment: 0,
      interest: 0,
      principal: 0,
      remainingBalance: loanPerCar * cars,
      operatingCashFlow: 0,
      netCashFlow: 0,
      cumulativeNetCashFlow: 0,
      cumulativePosition: -upfrontCash - loanPerCar * cars,
    },
  ];
  let fullCostMonths: number | null = null;
  let upfrontCashMonths: number | null = null;
  let previousPosition = -upfrontCash - loanPerCar * cars;
  let previousUpfrontCum = 0;

  for (let i = 0; i < scheduleMonths; i += 1) {
    const loan = loanRows[i];
    const beforeTax =
      monthlyOperating - (loan?.payment ?? 0) - inputs.overheadMonthly;
    const monthTax = inputs.taxEnabled ? Math.max(0, beforeTax) * taxRate : 0;
    const net = beforeTax - monthTax;
    cumulativeNet += net;
    const remaining = loan?.remainingBalance ?? 0;
    const position = -upfrontCash + cumulativeNet - remaining;
    schedule.push({
      month: i + 1,
      loanPayment: loan?.payment ?? 0,
      interest: loan?.interest ?? 0,
      principal: loan?.principal ?? 0,
      remainingBalance: remaining,
      operatingCashFlow: monthlyOperating - inputs.overheadMonthly,
      netCashFlow: net,
      cumulativeNetCashFlow: cumulativeNet,
      cumulativePosition: position,
    });
    if (fullCostMonths === null && position >= 0) {
      fullCostMonths = interpolatePayback(previousPosition, position, i + 1);
    }
    if (
      upfrontCash > 0 &&
      upfrontCashMonths === null &&
      cumulativeNet >= upfrontCash
    ) {
      upfrontCashMonths = interpolatePayback(
        previousUpfrontCum - upfrontCash,
        cumulativeNet - upfrontCash,
        i + 1,
      );
    }
    previousPosition = position;
    previousUpfrontCum = cumulativeNet;
  }

  const fiveYearRows = buildLoanSchedule({
    loanAmount: loanPerCar,
    apr: inputs.apr,
    termMonths: inputs.termMonths,
    months: Math.min(60, inputs.termMonths),
  });
  const fiveYearInterest = fiveYearRows.reduce((sum, row) => sum + row.interest, 0);

  const remainingLoanAtHorizon =
    schedule[horizonMonths]?.remainingBalance ?? 0;
  const horizonNet = schedule[horizonMonths]?.cumulativeNetCashFlow ?? 0;
  const remainingCarValue = remainingValueAmount(inputs, purchaseCost) * cars;
  const remainingValueAssumedZero = inputs.remainingValuePct === null;
  const capital = cars * purchaseCost;
  const horizonRoi =
    safeRatio(
      -upfrontCash + horizonNet - remainingLoanAtHorizon + remainingCarValue,
      capital,
    ) ?? 0;

  const cashOnCash =
    upfrontCash > 0 ? safeRatio(headlineNet, upfrontCash) : null;
  const cashYield = safeRatio(fleetNet, capital) ?? 0;

  const annualDepreciation =
    inputs.remainingValuePct === null
      ? 0
      : (purchaseCost * (1 - inputs.remainingValuePct)) / inputs.horizonYears;
  const yearOneInterest =
    cars > 0
      ? loanRows.slice(0, 12).reduce((sum, row) => sum + row.interest, 0) / cars
      : 0;
  const economicProfit =
    operatingCashFlow -
    yearOneInterest -
    annualDepreciation -
    overheadYear / cars;

  const perCarNetBeforeOverhead = netCashFlow;
  const paycheckAnnual =
    inputs.paycheckAmount === null
      ? null
      : inputs.paycheckPeriod === "month"
        ? inputs.paycheckAmount * 12
        : inputs.paycheckAmount;
  const paycheck = carsNeededForPaycheck({
    annualTarget: paycheckAnnual,
    perCarNet: perCarNetBeforeOverhead,
    overheadAnnual: overheadYear,
    taxEnabled: inputs.taxEnabled && taxRate < 1,
    taxRate,
    fleetNet: headlineNet,
  });

  const breakEven = breakEvenFromSnapshot({
    cars,
    operatingDays: inputs.operatingDays,
    farePerPaidMile: inputs.farePerPaidMile,
    teslaShare: inputs.teslaShare,
    emptyShare: inputs.emptyShare,
    electricityPerMile: elecPerMile,
    subscription,
    insurance,
    registration,
    otherCosts,
    cleaning,
    loanPaymentsYear,
    overheadYear,
    paidMilesYear: paidMilesYear * cars,
    grossFares: grossFares * cars,
    operatingCosts: operatingCosts * cars,
  });

  const todayTermsNet =
    cars *
      (0 -
        (subscription +
          insurance +
          registration +
          otherCosts +
          loanPaymentsYear)) -
    overheadYear;

  return {
    inputs,
    purchaseCost,
    extraPurchaseCosts,
    destinationFee,
    upfrontCash,
    loanAmount: loanPerCar * cars,
    monthlyLoanPayment: monthlyPayment,
    fiveYearInterest,
    paidMilesPerDay,
    paidMilesYear,
    totalMilesYear,
    emptyMilesYear,
    electricityPerMile: elecPerMile,
    perCar: {
      grossFares,
      teslaShare: teslaShareAmt,
      ownerRevenue,
      subscription,
      insurance,
      electricity,
      cleaning,
      registration,
      otherCosts,
      loanPayments: loanPaymentsYear,
      operatingCosts,
      operatingCashFlow,
      netCashFlow,
    },
    fleet: {
      grossFares: grossFares * cars,
      teslaShare: teslaShareAmt * cars,
      ownerRevenue: ownerRevenue * cars,
      operatingCosts: operatingCosts * cars,
      loanPayments: loanPaymentsYear * cars,
      overhead: overheadYear,
      netCashFlow: fleetNet,
      taxReserve,
      afterTaxNet,
      headlineNet,
    },
    depreciation: {
      enabled: inputs.remainingValuePct !== null,
      annualDepreciation: annualDepreciation * cars,
      economicProfit: economicProfit * cars - (inputs.remainingValuePct === null ? 0 : 0),
    },
    payback: {
      fullCostMonths,
      fullCostLabel:
        fullCostMonths === null
          ? FLEET_DOES_NOT_PAY_BACK
          : `${roundDisplay(fullCostMonths, 1)} months`,
      beyondHorizon:
        fullCostMonths !== null && fullCostMonths > horizonMonths,
      upfrontCashMonths,
      upfrontCashLabel:
        upfrontCash <= 0
          ? FLEET_NA_ZERO_DOWN
          : upfrontCashMonths === null
            ? FLEET_DOES_NOT_PAY_BACK
            : `${roundDisplay(upfrontCashMonths, 1)} months`,
    },
    returns: {
      cashOnCash,
      cashOnCashLabel:
        cashOnCash === null
          ? FLEET_NA_ZERO_DOWN
          : formatFleetPct(cashOnCash, 1),
      cashYield,
      horizonRoi,
      horizonProfitOnUpfront:
        upfrontCash > 0
          ? (-upfrontCash +
              horizonNet -
              remainingLoanAtHorizon +
              remainingCarValue) /
            upfrontCash
          : null,
      remainingValueUsed: remainingCarValue,
      remainingValueAssumedZero,
    },
    paycheck,
    breakEven,
    schedule,
    todayTermsNet,
  };
}

export function carsNeededForPaycheck({
  annualTarget,
  perCarNet,
  overheadAnnual,
  taxEnabled,
  taxRate,
  fleetNet,
}: {
  annualTarget: number | null;
  perCarNet: number;
  overheadAnnual: number;
  taxEnabled: boolean;
  taxRate: number;
  fleetNet: number;
}): FleetPaycheckResult {
  if (annualTarget === null) {
    return {
      carsNeeded: null,
      beyondGarage: false,
      message: null,
      meterRatio: null,
      meterLabel: "",
    };
  }
  if (annualTarget <= 0) {
    return {
      carsNeeded: 0,
      beyondGarage: false,
      message: null,
      meterRatio: 0,
      meterLabel: "0%",
    };
  }

  const targetBeforeReserve =
    taxEnabled && taxRate < 1 ? annualTarget / (1 - taxRate) : annualTarget;

  if (fleetNet < 0) {
    // meter still computed below when carsNeeded is known
  }

  if (perCarNet <= 0) {
    return {
      carsNeeded: null,
      beyondGarage: false,
      message: FLEET_CARS_WONT_REPLACE,
      meterRatio: fleetNet / annualTarget,
      meterLabel: fleetNet < 0 ? FLEET_LOSING_MONEY : "0%",
    };
  }

  let cars = Math.ceil((targetBeforeReserve + overheadAnnual) / perCarNet);
  if (cars < 0) {
    cars = 0;
  }

  const verifyNet = cars * perCarNet - overheadAnnual;
  const verifyHeadline =
    taxEnabled ? verifyNet - Math.max(0, verifyNet) * taxRate : verifyNet;
  if (verifyHeadline + 1e-6 < annualTarget && perCarNet > 0) {
    cars += 1;
  }

  const meterRatio = fleetNet / annualTarget;
  return {
    carsNeeded: cars,
    beyondGarage: cars > FLEET_RANGES.cars.max,
    message: cars > FLEET_RANGES.cars.max ? FLEET_BEYOND_GARAGE : null,
    meterRatio,
    meterLabel:
      fleetNet < 0
        ? FLEET_LOSING_MONEY
        : `${roundDisplay(meterRatio * 100, 0)}%`,
  };
}

function breakEvenFromSnapshot({
  cars,
  operatingDays,
  farePerPaidMile,
  teslaShare,
  emptyShare,
  electricityPerMile,
  subscription,
  insurance,
  registration,
  otherCosts,
  cleaning,
  loanPaymentsYear,
  overheadYear,
  paidMilesYear,
  grossFares,
  operatingCosts,
}: {
  cars: number;
  operatingDays: number;
  farePerPaidMile: number;
  teslaShare: number;
  emptyShare: number;
  electricityPerMile: number;
  subscription: number;
  insurance: number;
  registration: number;
  otherCosts: number;
  cleaning: number;
  loanPaymentsYear: number;
  overheadYear: number;
  paidMilesYear: number;
  grossFares: number;
  operatingCosts: number;
}): FleetBreakEven {
  const emptyDenom = 1 - emptyShare;
  const contributionPerPaidMile =
    emptyDenom > 0
      ? farePerPaidMile * (1 - teslaShare) - electricityPerMile / emptyDenom
      : Number.NEGATIVE_INFINITY;
  const fleetFixed =
    cars *
      (subscription +
        insurance +
        registration +
        otherCosts +
        loanPaymentsYear +
        cleaning) +
    overheadYear;
  const denomMiles = cars * operatingDays * contributionPerPaidMile;
  const paidMilesPerDay = safeRatio(fleetFixed, denomMiles);
  const safePaidMiles =
    paidMilesPerDay !== null && paidMilesPerDay >= 0 ? paidMilesPerDay : null;

  const fareDenom = paidMilesYear * (1 - teslaShare);
  const fareBreakEven = safeRatio(
    operatingCosts + cars * loanPaymentsYear + overheadYear,
    fareDenom,
  );
  const farePerPaidMileBreakEven =
    fareBreakEven !== null && fareBreakEven >= 0 ? fareBreakEven : null;

  const teslaShareRaw = safeRatio(
    operatingCosts + cars * loanPaymentsYear + overheadYear,
    grossFares,
  );
  const maxTeslaShare =
    teslaShareRaw === null ? null : 1 - teslaShareRaw;

  const blocked =
    safePaidMiles === null ||
    farePerPaidMileBreakEven === null ||
    contributionPerPaidMile <= 0;

  return {
    paidMilesPerDay: safePaidMiles,
    farePerPaidMile: farePerPaidMileBreakEven,
    maxTeslaShare,
    contributionPerPaidMile: Number.isFinite(contributionPerPaidMile)
      ? contributionPerPaidMile
      : 0,
    message: blocked ? FLEET_CANT_BREAK_EVEN : null,
  };
}

export function applyFirstBuyerExtras(inputs: FleetInputs): FleetInputs {
  return sanitizeFleetInputs({
    ...inputs,
    extraPurchaseCosts: FLEET_FIRST_BUYER_EXTRAS,
  });
}

export function toggleDestinationFee(
  inputs: FleetInputs,
  on: boolean,
): FleetInputs {
  return sanitizeFleetInputs({
    ...inputs,
    includeDestinationFee: on,
  });
}

const URL_KEYS = {
  version: "v",
  cars: "cars",
  preset: "preset",
  price: "price",
  extra: "extra",
  dest: "dest",
  buy: "buy",
  down: "down",
  apr: "apr",
  term: "term",
  miles: "miles",
  ridesOn: "rides",
  ridesPerDay: "rpd",
  milesPerRide: "mpr",
  fare: "fare",
  tesla: "tesla",
  empty: "empty",
  days: "days",
  sub: "sub",
  ins: "ins",
  clean: "clean",
  kwh: "kwh",
  mpge: "mpge",
  reg: "reg",
  other: "other",
  overhead: "oh",
  residual: "resid",
  horizon: "horizon",
  taxOn: "tax",
  taxRate: "rate",
  pay: "pay",
  payUnit: "payunit",
  includePay: "keep",
} as const;

function nearlyEqual(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-9;
}

function setIfChanged(
  params: URLSearchParams,
  key: string,
  value: string,
  isDefault: boolean,
) {
  if (!isDefault) {
    params.set(key, value);
  }
}

export function encodeFleetSearchParams(inputs: FleetInputs): URLSearchParams {
  const clean = sanitizeFleetInputs(inputs);
  const params = new URLSearchParams();
  params.set(URL_KEYS.version, CYBERCAB_FLEET_URL_VERSION);
  params.set(URL_KEYS.preset, clean.preset);
  setIfChanged(params, URL_KEYS.cars, String(clean.cars), clean.cars === FLEET_DEFAULTS.cars);
  setIfChanged(params, URL_KEYS.price, String(clean.price), nearlyEqual(clean.price, FLEET_DEFAULTS.price));
  setIfChanged(
    params,
    URL_KEYS.extra,
    String(clean.extraPurchaseCosts),
    nearlyEqual(clean.extraPurchaseCosts, FLEET_DEFAULTS.extraPurchaseCosts),
  );
  setIfChanged(params, URL_KEYS.dest, "1", !clean.includeDestinationFee);
  setIfChanged(
    params,
    URL_KEYS.buy,
    clean.purchaseMode,
    clean.purchaseMode === FLEET_DEFAULTS.purchaseMode,
  );
  setIfChanged(
    params,
    URL_KEYS.down,
    String(clean.downPaymentPct),
    nearlyEqual(clean.downPaymentPct, FLEET_DEFAULTS.downPaymentPct),
  );
  setIfChanged(params, URL_KEYS.apr, String(clean.apr), nearlyEqual(clean.apr, FLEET_DEFAULTS.apr));
  setIfChanged(
    params,
    URL_KEYS.term,
    String(clean.termMonths),
    clean.termMonths === FLEET_DEFAULTS.termMonths,
  );
  setIfChanged(
    params,
    URL_KEYS.miles,
    String(clean.paidMilesPerDay),
    nearlyEqual(clean.paidMilesPerDay, FLEET_DEFAULTS.paidMilesPerDay),
  );
  setIfChanged(params, URL_KEYS.ridesOn, "1", clean.rideMode !== "rides");
  setIfChanged(
    params,
    URL_KEYS.ridesPerDay,
    String(clean.ridesPerDay),
    nearlyEqual(clean.ridesPerDay, FLEET_DEFAULTS.ridesPerDay),
  );
  setIfChanged(
    params,
    URL_KEYS.milesPerRide,
    String(clean.milesPerRide),
    nearlyEqual(clean.milesPerRide, FLEET_DEFAULTS.milesPerRide),
  );
  setIfChanged(
    params,
    URL_KEYS.fare,
    String(clean.farePerPaidMile),
    nearlyEqual(clean.farePerPaidMile, FLEET_DEFAULTS.farePerPaidMile),
  );
  setIfChanged(
    params,
    URL_KEYS.tesla,
    String(clean.teslaShare),
    nearlyEqual(clean.teslaShare, FLEET_DEFAULTS.teslaShare),
  );
  setIfChanged(
    params,
    URL_KEYS.empty,
    String(clean.emptyShare),
    nearlyEqual(clean.emptyShare, FLEET_DEFAULTS.emptyShare),
  );
  setIfChanged(
    params,
    URL_KEYS.days,
    String(clean.operatingDays),
    clean.operatingDays === FLEET_DEFAULTS.operatingDays,
  );
  setIfChanged(
    params,
    URL_KEYS.sub,
    String(clean.subscriptionMonthly),
    nearlyEqual(clean.subscriptionMonthly, FLEET_DEFAULTS.subscriptionMonthly),
  );
  setIfChanged(
    params,
    URL_KEYS.ins,
    String(clean.insuranceAnnual),
    nearlyEqual(clean.insuranceAnnual, FLEET_DEFAULTS.insuranceAnnual),
  );
  setIfChanged(
    params,
    URL_KEYS.clean,
    String(clean.cleaningPerDay),
    nearlyEqual(clean.cleaningPerDay, FLEET_DEFAULTS.cleaningPerDay),
  );
  setIfChanged(
    params,
    URL_KEYS.kwh,
    String(clean.electricityPrice),
    nearlyEqual(clean.electricityPrice, FLEET_DEFAULTS.electricityPrice),
  );
  setIfChanged(
    params,
    URL_KEYS.mpge,
    String(clean.mpge),
    nearlyEqual(clean.mpge, FLEET_DEFAULTS.mpge),
  );
  setIfChanged(
    params,
    URL_KEYS.reg,
    String(clean.registrationAnnual),
    nearlyEqual(clean.registrationAnnual, FLEET_DEFAULTS.registrationAnnual),
  );
  setIfChanged(
    params,
    URL_KEYS.other,
    String(clean.otherMonthly),
    nearlyEqual(clean.otherMonthly, FLEET_DEFAULTS.otherMonthly),
  );
  setIfChanged(
    params,
    URL_KEYS.overhead,
    String(clean.overheadMonthly),
    nearlyEqual(clean.overheadMonthly, FLEET_DEFAULTS.overheadMonthly),
  );
  if (clean.remainingValuePct !== null) {
    params.set(URL_KEYS.residual, String(clean.remainingValuePct));
  }
  setIfChanged(
    params,
    URL_KEYS.horizon,
    String(clean.horizonYears),
    clean.horizonYears === FLEET_DEFAULTS.horizonYears,
  );
  setIfChanged(params, URL_KEYS.taxOn, "1", !clean.taxEnabled);
  setIfChanged(
    params,
    URL_KEYS.taxRate,
    String(clean.taxRate),
    nearlyEqual(clean.taxRate, FLEET_DEFAULTS.taxRate),
  );
  if (clean.includePaycheckInLink && clean.paycheckAmount !== null) {
    params.set(URL_KEYS.includePay, "1");
    params.set(URL_KEYS.pay, String(clean.paycheckAmount));
    params.set(URL_KEYS.payUnit, clean.paycheckPeriod);
  }
  return params;
}

export function fleetSharePath(inputs: FleetInputs): string {
  const query = encodeFleetSearchParams(inputs).toString();
  return query ? `${CYBERCAB_FLEET_PATH}?${query}` : CYBERCAB_FLEET_PATH;
}

const CALCULATOR_PARAM_KEYS = new Set<string>(Object.values(URL_KEYS));

export function hasFleetParams(search: string): boolean {
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  for (const key of params.keys()) {
    if (CALCULATOR_PARAM_KEYS.has(key)) {
      return true;
    }
  }
  return false;
}

export function mergeFleetSearchParams(
  currentSearch: string,
  inputs: FleetInputs,
): string {
  const merged = new URLSearchParams(
    currentSearch.startsWith("?") ? currentSearch.slice(1) : currentSearch,
  );
  for (const key of CALCULATOR_PARAM_KEYS) {
    merged.delete(key);
  }
  const next = encodeFleetSearchParams(inputs);
  next.forEach((value, key) => {
    merged.set(key, value);
  });
  const qs = merged.toString();
  return qs ? `?${qs}` : "";
}

function readNumber(params: URLSearchParams, key: string): number | undefined {
  const raw = params.get(key);
  if (raw === null || raw.trim() === "") {
    return undefined;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
}

export function decodeFleetSearchParams(
  search: string | URLSearchParams,
): FleetInputs {
  const params =
    typeof search === "string"
      ? new URLSearchParams(search.startsWith("?") ? search.slice(1) : search)
      : search;
  const version = params.get(URL_KEYS.version);
  if (version && version !== CYBERCAB_FLEET_URL_VERSION) {
    return defaultFleetInputs();
  }

  const presetRaw = params.get(URL_KEYS.preset);
  const next: Partial<FleetInputs> = {};
  const cars = readNumber(params, URL_KEYS.cars);
  if (cars !== undefined) next.cars = cars;
  const price = readNumber(params, URL_KEYS.price);
  if (price !== undefined) next.price = price;
  const extra = readNumber(params, URL_KEYS.extra);
  if (extra !== undefined) next.extraPurchaseCosts = extra;
  if (params.get(URL_KEYS.dest) === "1") next.includeDestinationFee = true;
  const buy = params.get(URL_KEYS.buy);
  if (buy === "cash" || buy === "financed") next.purchaseMode = buy;
  const down = readNumber(params, URL_KEYS.down);
  if (down !== undefined) next.downPaymentPct = down;
  const apr = readNumber(params, URL_KEYS.apr);
  if (apr !== undefined) next.apr = apr;
  const term = readNumber(params, URL_KEYS.term);
  if (term !== undefined) next.termMonths = asLoanTerm(term);
  const miles = readNumber(params, URL_KEYS.miles);
  if (miles !== undefined) next.paidMilesPerDay = miles;
  if (params.get(URL_KEYS.ridesOn) === "1") next.rideMode = "rides";
  const rpd = readNumber(params, URL_KEYS.ridesPerDay);
  if (rpd !== undefined) next.ridesPerDay = rpd;
  const mpr = readNumber(params, URL_KEYS.milesPerRide);
  if (mpr !== undefined) next.milesPerRide = mpr;
  const fare = readNumber(params, URL_KEYS.fare);
  if (fare !== undefined) next.farePerPaidMile = fare;
  const tesla = readNumber(params, URL_KEYS.tesla);
  if (tesla !== undefined) next.teslaShare = tesla;
  const empty = readNumber(params, URL_KEYS.empty);
  if (empty !== undefined) next.emptyShare = empty;
  const days = readNumber(params, URL_KEYS.days);
  if (days !== undefined) next.operatingDays = days;
  const sub = readNumber(params, URL_KEYS.sub);
  if (sub !== undefined) next.subscriptionMonthly = sub;
  const ins = readNumber(params, URL_KEYS.ins);
  if (ins !== undefined) next.insuranceAnnual = ins;
  const clean = readNumber(params, URL_KEYS.clean);
  if (clean !== undefined) next.cleaningPerDay = clean;
  const kwh = readNumber(params, URL_KEYS.kwh);
  if (kwh !== undefined) next.electricityPrice = kwh;
  const mpge = readNumber(params, URL_KEYS.mpge);
  if (mpge !== undefined) next.mpge = mpge;
  const reg = readNumber(params, URL_KEYS.reg);
  if (reg !== undefined) next.registrationAnnual = reg;
  const other = readNumber(params, URL_KEYS.other);
  if (other !== undefined) next.otherMonthly = other;
  const overhead = readNumber(params, URL_KEYS.overhead);
  if (overhead !== undefined) next.overheadMonthly = overhead;
  const residual = readNumber(params, URL_KEYS.residual);
  if (residual !== undefined) next.remainingValuePct = residual;
  const horizon = readNumber(params, URL_KEYS.horizon);
  if (horizon !== undefined) next.horizonYears = horizon;
  if (params.get(URL_KEYS.taxOn) === "1") next.taxEnabled = true;
  const taxRate = readNumber(params, URL_KEYS.taxRate);
  if (taxRate !== undefined) next.taxRate = taxRate;
  if (params.get(URL_KEYS.includePay) === "1") {
    next.includePaycheckInLink = true;
    const pay = readNumber(params, URL_KEYS.pay);
    if (pay !== undefined) next.paycheckAmount = pay;
    const unit = params.get(URL_KEYS.payUnit);
    if (unit === "month" || unit === "year") next.paycheckPeriod = unit;
  }

  let decoded = sanitizeFleetInputs(next);
  if (
    presetRaw === "conservative" ||
    presetRaw === "base" ||
    presetRaw === "optimistic"
  ) {
    const hasOperatingOverride =
      miles !== undefined ||
      fare !== undefined ||
      tesla !== undefined ||
      empty !== undefined ||
      days !== undefined ||
      ins !== undefined ||
      clean !== undefined ||
      params.get(URL_KEYS.ridesOn) === "1";
    if (!hasOperatingOverride) {
      decoded = applyPreset(decoded, presetRaw);
    }
  }
  return decoded;
}

export function buildFleetCsv(snapshot: FleetSnapshot): string {
  const { inputs } = snapshot;
  const lines = [
    "section,key,value",
    `input,cars,${inputs.cars}`,
    `input,preset,${inputs.preset}`,
    `input,price,${inputs.price}`,
    `input,extraPurchaseCosts,${snapshot.extraPurchaseCosts}`,
    `input,includeDestinationFee,${inputs.includeDestinationFee}`,
    `input,destinationFee,${snapshot.destinationFee}`,
    `input,purchaseMode,${inputs.purchaseMode}`,
    `input,downPaymentPct,${inputs.downPaymentPct}`,
    `input,apr,${inputs.apr}`,
    `input,termMonths,${inputs.termMonths}`,
    `input,paidMilesPerDay,${snapshot.paidMilesPerDay}`,
    `input,farePerPaidMile,${inputs.farePerPaidMile}`,
    `input,teslaShare,${inputs.teslaShare}`,
    `input,emptyShare,${inputs.emptyShare}`,
    `input,operatingDays,${inputs.operatingDays}`,
    `input,subscriptionMonthly,${inputs.subscriptionMonthly}`,
    `input,insuranceAnnual,${inputs.insuranceAnnual}`,
    `input,cleaningPerDay,${inputs.cleaningPerDay}`,
    `input,electricityPrice,${inputs.electricityPrice}`,
    `input,mpge,${inputs.mpge}`,
    `input,registrationAnnual,${inputs.registrationAnnual}`,
    `input,otherMonthly,${inputs.otherMonthly}`,
    `input,overheadMonthly,${inputs.overheadMonthly}`,
    `input,horizonYears,${inputs.horizonYears}`,
    `input,rideMode,${inputs.rideMode}`,
    `input,ridesPerDay,${inputs.ridesPerDay}`,
    `input,milesPerRide,${inputs.milesPerRide}`,
    `input,remainingValuePct,${inputs.remainingValuePct ?? ""}`,
    `input,taxEnabled,${inputs.taxEnabled}`,
    `input,taxRate,${inputs.taxRate}`,
    `result,fleetNetAnnual,${snapshot.fleet.netCashFlow}`,
    `result,fleetNetMonthly,${snapshot.fleet.netCashFlow / 12}`,
    `result,fullCostPaybackMonths,${snapshot.payback.fullCostMonths ?? ""}`,
    `result,taxReserveAnnual,${snapshot.fleet.taxReserve}`,
    `result,headlineNetAnnual,${snapshot.fleet.headlineNet}`,
    `result,headlineNetMonthly,${snapshot.fleet.headlineNet / 12}`,
    `result,purchaseCostPerCar,${snapshot.purchaseCost}`,
    `result,remainingValueAtHorizon,${snapshot.returns.remainingValueUsed}`,
    `result,beyondHorizon,${snapshot.payback.beyondHorizon}`,
    `result,todayTermsNet,${snapshot.todayTermsNet}`,
    "month,loanPayment,interest,principal,remainingBalance,operatingCashFlow,netCashFlow,cumulativeNetCashFlow,cumulativePosition",
  ];
  const horizonMonths = inputs.horizonYears * 12;
  const monthZero = snapshot.schedule[0];
  if (monthZero) {
    lines.push(
      [
        monthZero.month,
        monthZero.loanPayment,
        monthZero.interest,
        monthZero.principal,
        monthZero.remainingBalance,
        monthZero.operatingCashFlow,
        monthZero.netCashFlow,
        monthZero.cumulativeNetCashFlow,
        monthZero.cumulativePosition,
      ].join(","),
    );
  }
  for (const row of snapshot.schedule.filter((item) => item.month > 0).slice(0, horizonMonths)) {
    lines.push(
      [
        row.month,
        row.loanPayment,
        row.interest,
        row.principal,
        row.remainingBalance,
        row.operatingCashFlow,
        row.netCashFlow,
        row.cumulativeNetCashFlow,
        row.cumulativePosition,
      ].join(","),
    );
  }
  return `${lines.join("\n")}\n`;
}

export function buildFleetPlanSummary(snapshot: FleetSnapshot): string {
  const cars = snapshot.inputs.cars;
  const preset =
    snapshot.inputs.preset === "custom"
      ? "Custom"
      : FLEET_PRESETS[snapshot.inputs.preset].label;
  const paycheckLine =
    snapshot.paycheck.carsNeeded === null
      ? snapshot.paycheck.message ?? ""
      : `Cars to replace the paycheck goal: ${snapshot.paycheck.carsNeeded}`;
  return [
    `Cybercab Fleet Calculator · ${cars} car${cars === 1 ? "" : "s"} · ${preset}`,
    `Illustrative fleet net: ${formatFleetUsd(snapshot.fleet.headlineNet / 12)}/month, ${formatFleetUsd(snapshot.fleet.headlineNet)}/year.`,
    `Full-cost payback: ${snapshot.payback.fullCostLabel}.`,
    paycheckLine,
    FLEET_CARD_HONESTY,
    FLEET_DISCLAIMER,
    "dadledger.com/tools/cybercab-fleet",
  ]
    .filter(Boolean)
    .join("\n");
}

export function annualFleetNet(raw: Partial<FleetInputs> = {}): number {
  const inputs = sanitizeFleetInputs(raw);
  return computeAnnualEconomics(inputs).headlineNet;
}

export function fleetPaybackDisplayLabel(snapshot: FleetSnapshot): string {
  if (snapshot.payback.fullCostMonths !== null) {
    return snapshot.payback.fullCostLabel;
  }
  const last = snapshot.schedule[snapshot.schedule.length - 1];
  if (last && last.netCashFlow > 0) {
    return FLEET_PAYBACK_20_YEARS;
  }
  return FLEET_DOES_NOT_PAY_BACK;
}

export function fleetPresetDisplayLabel(inputs: FleetInputs): string {
  return inputs.preset === "custom"
    ? "Custom"
    : FLEET_PRESETS[inputs.preset].label;
}

export function fleetPaybackStripLabel(snapshot: FleetSnapshot): string {
  const preset = fleetPresetDisplayLabel(snapshot.inputs);
  if (snapshot.payback.fullCostMonths !== null) {
    return `${preset} · ${roundDisplay(snapshot.payback.fullCostMonths, 1)} mo payback`;
  }
  const display = fleetPaybackDisplayLabel(snapshot);
  if (display === FLEET_PAYBACK_20_YEARS) {
    return `${preset} · ${FLEET_PAYBACK_20_YEARS_STRIP}`;
  }
  return `${preset} · ${FLEET_DOES_NOT_PAY_BACK}`;
}

export function applyPaycheckQuickGoal(
  inputs: FleetInputs,
  annualAmount: number,
): FleetInputs {
  return sanitizeFleetInputs({
    ...inputs,
    paycheckAmount: annualAmount,
    paycheckPeriod: "year",
  });
}

export function sensitivityMilesFareGrid(
  inputs: FleetInputs,
  size: 3 | 5,
): {
  milesAxis: number[];
  fareAxis: number[];
  cells: number[][];
} {
  const milesCenter = paidMilesPerDayFromInputs(inputs);
  const fareCenter = inputs.farePerPaidMile;
  const offsets = size === 5 ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.2, 0, 0.2];
  const milesAxis = offsets.map((offset) =>
    clampNumber(
      milesCenter * (1 + offset),
      FLEET_RANGES.paidMilesPerDay.min,
      FLEET_RANGES.paidMilesPerDay.max,
    ),
  );
  const fareAxis = offsets.map((offset) =>
    clampNumber(
      fareCenter * (1 + offset),
      FLEET_RANGES.farePerPaidMile.min,
      FLEET_RANGES.farePerPaidMile.max,
    ),
  );
  const cells = milesAxis.map((miles) =>
    fareAxis.map((fare) =>
      annualFleetNet({
        ...inputs,
        rideMode: "miles",
        paidMilesPerDay: miles,
        farePerPaidMile: fare,
      }),
    ),
  );
  return { milesAxis, fareAxis, cells };
}

export type FleetWaterfallStep = {
  id: string;
  label: string;
  amount: number;
  start: number;
  end: number;
};

export function fleetWaterfall(snapshot: FleetSnapshot): FleetWaterfallStep[] {
  const cars = snapshot.inputs.cars;
  const deductions: Array<[string, string, number]> = [
    ["tesla", "Tesla cut", snapshot.fleet.teslaShare],
    ["subscription", "Subscription", snapshot.perCar.subscription * cars],
    ["loan", "Loan", snapshot.fleet.loanPayments],
    ["insurance", "Insurance", snapshot.perCar.insurance * cars],
    ["electricity", "Electricity", snapshot.perCar.electricity * cars],
    ["cleaning", "Cleaning", snapshot.perCar.cleaning * cars],
    ["registration", "Registration", snapshot.perCar.registration * cars],
    ["other", "Other costs", snapshot.perCar.otherCosts * cars],
    ["overhead", "Fleet overhead", snapshot.fleet.overhead],
    ["tax", "Tax reserve", snapshot.fleet.taxReserve],
  ];
  const steps: FleetWaterfallStep[] = [
    {
      id: "gross",
      label: "Gross fares",
      amount: snapshot.fleet.grossFares,
      start: 0,
      end: snapshot.fleet.grossFares,
    },
  ];
  let cursor = snapshot.fleet.grossFares;
  for (const [id, label, amount] of deductions) {
    if (amount === 0 && id !== "tax") {
      continue;
    }
    if (amount === 0) {
      continue;
    }
    const start = cursor;
    cursor -= amount;
    steps.push({ id, label, amount: -amount, start, end: cursor });
  }
  steps.push({
    id: "net",
    label: cursor < 0 ? "Loss" : "Net",
    amount: snapshot.fleet.headlineNet,
    start: 0,
    end: snapshot.fleet.headlineNet,
  });
  return steps;
}

export function sensitivityTornado(inputs: FleetInputs): Array<{
  id: string;
  label: string;
  low: number;
  high: number;
}> {
  const base = annualFleetNet(inputs);
  const fields: Array<{
    id: keyof FleetInputs;
    label: string;
    range: { min: number; max: number };
  }> = [
    { id: "paidMilesPerDay", label: "Paid miles/day", range: FLEET_RANGES.paidMilesPerDay },
    { id: "farePerPaidMile", label: "Fare per paid mile", range: FLEET_RANGES.farePerPaidMile },
    { id: "teslaShare", label: "Tesla's share", range: FLEET_RANGES.teslaShare },
    { id: "insuranceAnnual", label: "Insurance", range: FLEET_RANGES.insuranceAnnual },
    { id: "emptyShare", label: "Empty miles", range: FLEET_RANGES.emptyShare },
    { id: "operatingDays", label: "Operating days", range: FLEET_RANGES.operatingDays },
    { id: "cleaningPerDay", label: "Cleaning", range: FLEET_RANGES.cleaningPerDay },
  ];

  return fields
    .map((field) => {
      const current =
        field.id === "paidMilesPerDay"
          ? paidMilesPerDayFromInputs(inputs)
          : Number(inputs[field.id]);
      const lowInputs = sanitizeFleetInputs({
        ...inputs,
        rideMode: field.id === "paidMilesPerDay" ? "miles" : inputs.rideMode,
        [field.id]: clampNumber(current * 0.8, field.range.min, field.range.max),
      });
      const highInputs = sanitizeFleetInputs({
        ...inputs,
        rideMode: field.id === "paidMilesPerDay" ? "miles" : inputs.rideMode,
        [field.id]: clampNumber(current * 1.2, field.range.min, field.range.max),
      });
      return {
        id: field.id,
        label: field.label,
        low: annualFleetNet(lowInputs) - base,
        high: annualFleetNet(highInputs) - base,
      };
    })
    .sort(
      (a, b) =>
        Math.max(Math.abs(b.low), Math.abs(b.high)) -
        Math.max(Math.abs(a.low), Math.abs(a.high)),
    );
}

export function presetComparison(
  inputs: FleetInputs,
): Array<{ id: Exclude<FleetPresetId, "custom">; label: string; net: number }> {
  return (["conservative", "base", "optimistic"] as const).map((id) => ({
    id,
    label: FLEET_PRESETS[id].label,
    net: annualFleetNet(applyPreset(inputs, id)),
  }));
}
