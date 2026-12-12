import { normalizeRange, roundDollars } from "@/lib/rate-audit/math";
import type { LeakFlags, NumericRange } from "@/lib/rate-audit/types";

export const COUNT_UP_DURATION_MS = 900;
export const STAGGER_MIN_SEC = 0.15;
export const STAGGER_MAX_SEC = 1.2;
export const STAGGER_STEP_SEC = 0.15;
export const LOCKED_DOOR_DELAY_STEP_MS = 160;

/**
 * Ease-out cubic easing: 1 - (1 - k)^3 for k in [0, 1].
 */
export function easeOutCubic(k: number): number {
  if (!Number.isFinite(k) || k <= 0) {
    return 0;
  }
  if (k >= 1) {
    return 1;
  }
  return 1 - Math.pow(1 - k, 3);
}

/**
 * Interpolate a single non-negative dollar amount at progress k in [0, 1].
 * Guarantees exact equality with roundDollars(target) at k = 1.
 */
export function interpolateDollarAmount(target: number, k: number): number {
  const safeTarget = roundDollars(target);
  if (safeTarget === 0) {
    return 0;
  }
  const eased = easeOutCubic(k);
  if (eased >= 1) {
    return safeTarget;
  }
  if (eased <= 0) {
    return 0;
  }
  return Math.round(safeTarget * eased);
}

/**
 * Interpolate a dollar range [low, high] at progress k in [0, 1].
 * Guarantees exact equality with normalizeRange(low, high) at k = 1.
 */
export function interpolateRange(
  low: number,
  high: number,
  k: number
): NumericRange {
  const normalized = normalizeRange(low, high);
  return {
    low: interpolateDollarAmount(normalized.low, k),
    high: interpolateDollarAmount(normalized.high, k),
  };
}

/**
 * Unverified benchmark items must never animate or show dollar figures.
 */
export function canAnimateLeakAmount(flags?: LeakFlags): boolean {
  if (!flags) {
    return true;
  }
  return !flags.unverifiedBenchmark && !flags.excludedFromTotals;
}

/**
 * Compute per-child stagger delay in seconds, clamped to [0.15s, 1.2s].
 */
export function getStaggerDelaySec(index: number): number {
  const safeIndex = Number.isFinite(index) && index > 0 ? index : 0;
  const raw = STAGGER_MIN_SEC + safeIndex * STAGGER_STEP_SEC;
  const clamped = Math.min(STAGGER_MAX_SEC, Math.max(STAGGER_MIN_SEC, raw));
  return Math.round(clamped * 100) / 100;
}

/**
 * Compute Locked Door badge pop-in delay in milliseconds (index * 160ms).
 */
export function getLockedDoorDelayMs(index: number): number {
  const safeIndex = Number.isFinite(index) && index > 0 ? Math.floor(index) : 0;
  return safeIndex * LOCKED_DOOR_DELAY_STEP_MS;
}
