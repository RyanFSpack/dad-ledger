import { describe, expect, it } from "vitest";
import {
  canAnimateLeakAmount,
  easeOutCubic,
  getLockedDoorDelayMs,
  getStaggerDelaySec,
  interpolateDollarAmount,
  interpolateRange,
  STAGGER_MAX_SEC,
  STAGGER_MIN_SEC,
} from "@/lib/rate-audit/motion";

describe("rate-audit motion helpers", () => {
  describe("easeOutCubic", () => {
    it("clamps bounds and handles non-finite inputs safely", () => {
      expect(easeOutCubic(-0.5)).toBe(0);
      expect(easeOutCubic(0)).toBe(0);
      expect(easeOutCubic(1)).toBe(1);
      expect(easeOutCubic(1.5)).toBe(1);
      expect(easeOutCubic(Number.NaN)).toBe(0);
    });

    it("computes 1 - (1 - k)^3 and is monotonic on [0, 1]", () => {
      let prev = 0;
      for (let i = 0; i <= 20; i += 1) {
        const k = i / 20;
        const val = easeOutCubic(k);
        expect(val).toBeCloseTo(1 - Math.pow(1 - k, 3), 10);
        expect(val).toBeGreaterThanOrEqual(prev);
        prev = val;
      }
      expect(prev).toBe(1);
    });
  });

  describe("interpolateDollarAmount & interpolateRange", () => {
    it("exactly equals target at k = 1 and starts at 0 for k = 0", () => {
      expect(interpolateDollarAmount(1450, 0)).toBe(0);
      expect(interpolateDollarAmount(1450, 1)).toBe(1450);

      expect(interpolateRange(320, 1450, 0)).toEqual({ low: 0, high: 0 });
      expect(interpolateRange(320, 1450, 1)).toEqual({ low: 320, high: 1450 });
    });

    it("is monotonically non-decreasing across k in [0, 1]", () => {
      let prevLow = 0;
      let prevHigh = 0;
      for (let i = 0; i <= 50; i += 1) {
        const k = i / 50;
        const next = interpolateRange(420, 2890, k);
        expect(next.low).toBeGreaterThanOrEqual(prevLow);
        expect(next.high).toBeGreaterThanOrEqual(prevHigh);
        prevLow = next.low;
        prevHigh = next.high;
      }
      expect(prevLow).toBe(420);
      expect(prevHigh).toBe(2890);
    });
  });

  describe("canAnimateLeakAmount", () => {
    it("never allows animation for unverified or excluded items", () => {
      expect(canAnimateLeakAmount({ unverifiedBenchmark: true })).toBe(false);
      expect(canAnimateLeakAmount({ excludedFromTotals: true })).toBe(false);
      expect(
        canAnimateLeakAmount({
          unverifiedBenchmark: true,
          excludedFromTotals: true,
        })
      ).toBe(false);
      expect(canAnimateLeakAmount({ locked_door: true })).toBe(true);
      expect(canAnimateLeakAmount(undefined)).toBe(true);
    });
  });

  describe("stagger & badge delays", () => {
    it("clamps stagger delays between 0.15s and 1.2s", () => {
      expect(getStaggerDelaySec(-2)).toBe(STAGGER_MIN_SEC);
      expect(getStaggerDelaySec(0)).toBe(0.15);
      expect(getStaggerDelaySec(1)).toBe(0.3);
      expect(getStaggerDelaySec(20)).toBe(STAGGER_MAX_SEC);
    });

    it("computes locked door delay as index * 160ms", () => {
      expect(getLockedDoorDelayMs(-1)).toBe(0);
      expect(getLockedDoorDelayMs(0)).toBe(0);
      expect(getLockedDoorDelayMs(1)).toBe(160);
      expect(getLockedDoorDelayMs(3)).toBe(480);
    });
  });
});
