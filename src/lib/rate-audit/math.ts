import type { NumericRange } from "@/lib/rate-audit/types";

/**
 * Standard monthly amortization payment M(P, r, n).
 * Handles 0% APR safely and guards against non-positive principal or term.
 */
export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  months: number
): number {
  if (!Number.isFinite(principal) || !Number.isFinite(annualRate) || !Number.isFinite(months)) {
    return 0;
  }
  if (principal <= 0 || months <= 0) {
    return 0;
  }
  if (annualRate <= 0) {
    return principal / months;
  }

  const monthlyRate = annualRate / 12;
  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * (monthlyRate * factor)) / (factor - 1);
}

export function clampNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

export function roundDollars(value: number): number {
  return Math.round(clampNonNegative(value));
}

export function normalizeRange(low: number, high: number): NumericRange {
  const safeLow = roundDollars(low);
  const safeHigh = roundDollars(high);
  return safeLow <= safeHigh
    ? { low: safeLow, high: safeHigh }
    : { low: safeHigh, high: safeLow };
}

export function formatUsd(amount: number): string {
  const safe = roundDollars(amount);
  return `$${safe.toLocaleString("en-US")}`;
}

export function formatUsdRange(low: number, high: number): string {
  const normalized = normalizeRange(low, high);
  if (normalized.low === normalized.high) {
    return formatUsd(normalized.low);
  }
  return `${formatUsd(normalized.low)}–${formatUsd(normalized.high)}`;
}

export function formatPercent(decimalRate: number, decimals = 2): string {
  if (!Number.isFinite(decimalRate)) {
    return "0.00%";
  }
  return `${(decimalRate * 100).toFixed(decimals)}%`;
}
