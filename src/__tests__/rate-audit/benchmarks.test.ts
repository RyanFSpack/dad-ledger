import { describe, expect, it } from "vitest";
import {
  BENCHMARK_DATASET,
  BENCHMARK_META,
  BENCHMARKS,
} from "@/data/benchmarks";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

describe("benchmarks registry", () => {
  it("has valid top-level metadata", () => {
    expect(BENCHMARK_META.schemaVersion).toBeTruthy();
    expect(BENCHMARK_META.lastReviewedDate).toBe("2026-12-11");
    expect(BENCHMARK_META.nextScheduledReviewDate).toMatch(ISO_DATE_RE);
    expect(BENCHMARK_META.staleAfterDays).toBe(45);
    expect(BENCHMARK_DATASET.entries).toBe(BENCHMARKS);
  });

  it("enforces schema, sourceUrl, ISO date, verified/value invariant, and decimal rate bounds", () => {
    const percentUnits = new Set([
      "percent_apr",
      "percent_apy",
      "percent_share",
    ]);

    for (const entry of Object.values(BENCHMARKS)) {
      expect(entry.id.length).toBeGreaterThan(0);
      expect(entry.label.length).toBeGreaterThan(0);
      expect(entry.sourceName.trim().length).toBeGreaterThan(0);
      expect(entry.sourceUrl.startsWith("https://")).toBe(true);
      expect(entry.asOfDate).toMatch(ISO_DATE_RE);
      expect(typeof entry.verified).toBe("boolean");

      if (entry.verified) {
        expect(entry.value).not.toBeNull();
      } else {
        expect(entry.value).toBeNull();
      }

      if (entry.value !== null && percentUnits.has(entry.unit)) {
        if (typeof entry.value === "number") {
          expect(entry.value).toBeGreaterThan(0);
          expect(entry.value).toBeLessThan(0.5);
        } else {
          expect(entry.value.low).toBeGreaterThan(0);
          expect(entry.value.low).toBeLessThan(0.5);
          expect(entry.value.high).toBeGreaterThan(0);
          expect(entry.value.high).toBeLessThan(0.5);
          expect(entry.value.low).toBeLessThanOrEqual(entry.value.high);
        }
      }
    }
  });

  it("matches exact required FRED and derived benchmark values", () => {
    expect(BENCHMARKS.mortgage_30yr_fixed.value).toBe(0.0723);
    expect(BENCHMARKS.mortgage_30yr_fixed.asOfDate).toBe("2026-12-10");
    expect(BENCHMARKS.mortgage_30yr_fixed.verified).toBe(true);

    expect(BENCHMARKS.mortgage_15yr_fixed.value).toBe(0.0651);
    expect(BENCHMARKS.mortgage_15yr_fixed.asOfDate).toBe("2026-12-10");
    expect(BENCHMARKS.mortgage_15yr_fixed.verified).toBe(true);

    expect(BENCHMARKS.savings_national_avg.value).toBe(0.0039);
    expect(BENCHMARKS.savings_national_avg.asOfDate).toBe("2026-11-01");
    expect(BENCHMARKS.savings_national_avg.verified).toBe(true);

    expect(BENCHMARKS.credit_card_avg_apr.value).toBe(0.2119);
    expect(BENCHMARKS.credit_card_avg_apr.asOfDate).toBe("2026-08-01");
    expect(BENCHMARKS.credit_card_avg_apr.verified).toBe(true);

    expect(BENCHMARKS.auto_loan_60mo_avg.value).toBe(0.0754);
    expect(BENCHMARKS.auto_loan_60mo_avg.asOfDate).toBe("2026-08-01");
    expect(BENCHMARKS.auto_loan_60mo_avg.verified).toBe(true);

    expect(BENCHMARKS.bank_prime_rate.value).toBe(0.07);
    expect(BENCHMARKS.bank_prime_rate.asOfDate).toBe("2026-12-03");
    expect(BENCHMARKS.bank_prime_rate.verified).toBe(true);

    expect(BENCHMARKS.fed_funds_target_range.value).toEqual({
      low: 0.04,
      high: 0.0425,
    });
    expect(BENCHMARKS.fed_funds_target_range.asOfDate).toBe("2026-12-11");
    expect(BENCHMARKS.fed_funds_target_range.verified).toBe(true);

    expect(BENCHMARKS.hysa_competitive_range.value).toEqual({
      low: 0.035,
      high: 0.0425,
    });
    expect(BENCHMARKS.hysa_competitive_range.asOfDate).toBe("2026-12-11");
    expect(BENCHMARKS.hysa_competitive_range.verified).toBe(true);
    expect(BENCHMARKS.hysa_competitive_range.derived).toBe(true);
  });
});
