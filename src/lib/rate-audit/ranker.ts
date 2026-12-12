import { BENCHMARKS } from "@/data/benchmarks";
import { calculateAllLeaks } from "@/lib/rate-audit/calculators";
import { normalizeRange } from "@/lib/rate-audit/math";
import type {
  BenchmarkSet,
  HouseholdAuditInput,
  LeakModuleId,
  LeakResult,
  RankedAuditSummary,
  ShieldStatus,
} from "@/lib/rate-audit/types";

function getMidpoint(result: LeakResult): number {
  return (result.low + result.high) / 2;
}

export function compareLeaks(a: LeakResult, b: LeakResult): number {
  const midDiff = getMidpoint(b) - getMidpoint(a);
  if (midDiff !== 0) {
    return midDiff;
  }
  if (a.category !== b.category) {
    return a.category === "rate_math" ? -1 : 1;
  }
  return b.high - a.high;
}

export function rankLeaks(results: LeakResult[]): RankedAuditSummary {
  const excludedUnverified: LeakModuleId[] = [];
  const lockedDoors: LeakModuleId[] = [];
  const openWindows: LeakModuleId[] = [];
  const eligible: LeakResult[] = [];

  for (const result of results) {
    if (result.flags.locked_door) {
      lockedDoors.push(result.id);
    }
    if (result.flags.open_window || result.flags.priority_risk_alert) {
      openWindows.push(result.id);
    }
    if (result.flags.unverifiedBenchmark || result.flags.excludedFromTotals) {
      excludedUnverified.push(result.id);
      continue;
    }
    if (result.high > 0) {
      eligible.push(result);
    }
  }

  const sorted = [...eligible].sort(compareLeaks);
  const top3 = sorted.slice(0, 3);
  const remaining = sorted.slice(3);

  const rawLow = top3.reduce((sum, item) => sum + item.low, 0);
  const rawHigh = top3.reduce((sum, item) => sum + item.high, 0);
  const headlineRange = normalizeRange(rawLow, rawHigh);

  let shieldStatus: ShieldStatus = "neutral";
  if (openWindows.length > 0 && lockedDoors.length > 0) {
    shieldStatus = "mixed";
  } else if (openWindows.length > 0) {
    shieldStatus = "open_window";
  } else if (lockedDoors.length > 0) {
    shieldStatus = "locked_door";
  }

  return {
    top3,
    remaining,
    allResults: results,
    headlineRange,
    shieldStatus,
    lockedDoors,
    openWindows,
    excludedUnverified,
  };
}

export function rankHouseholdAudit(
  input: HouseholdAuditInput,
  benchmarks: BenchmarkSet = BENCHMARKS
): RankedAuditSummary {
  const results = calculateAllLeaks(input, benchmarks);
  return rankLeaks(results);
}
