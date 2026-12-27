import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  annualCompound,
  auditCtaCopy,
  buildShareSummary,
  chooseSquareValue,
  clampClockAge,
  clampClockMonthly,
  CLOCK_MOBILE_WIDTH_PX,
  CLOCK_SQUARE_GAP_PX,
  CLOCK_SQUARE_MIN_PX,
  contributionMonthsForStartAge,
  defaultClockInputs,
  formatTimer,
  formatWaitPenaltyCallout,
  growthSharePercent,
  maxSquaresForWidth,
  preferredSquarePx,
  monthlyRateFromAnnual,
  openingContrast,
  parseClockSearchParams,
  projectClockBalance,
  realLifeMilestonesReached,
  receiptDisplayName,
  sanitizeClockName,
  snapshotClock,
  squaresForAmount,
} from "@/lib/compounding-clock";

describe("compounding clock math", () => {
  it("labels the opening contrast as annual compounding at 7% real", () => {
    const contrast = openingContrast();

    expect(annualCompound(1_000, 0.07, 65)).toBeCloseTo(81_272.86, 1);
    expect(annualCompound(1_000, 0.07, 40)).toBeCloseTo(14_974.46, 1);
    expect(contrast.birthDisplay).toBe(81_273);
    expect(contrast.delayedDisplay).toBe(14_974);
    expect(contrast.ratioDisplay).toBe(5.4);
  });

  it("uses monthly compounding at r/12 for the interactive calculator", () => {
    expect(monthlyRateFromAnnual(0.07)).toBeCloseTo(0.07 / 12, 12);

    const lump = projectClockBalance({
      startAge: 0,
      monthly: 0,
      seedOn: true,
      annualRate: 0.07,
      targetAge: 1,
    });

    expect(lump.balance).toBeCloseTo(1_000 * (1 + 0.07 / 12) ** 12, 8);
    expect(lump.principal).toBe(1_000);
  });

  it("adds month-end contributions through age 18, then compounds untouched", () => {
    const through18 = projectClockBalance({
      startAge: 0,
      monthly: 100,
      seedOn: false,
      annualRate: 0,
      targetAge: 18,
    });
    const through30 = projectClockBalance({
      startAge: 0,
      monthly: 100,
      seedOn: false,
      annualRate: 0,
      targetAge: 30,
    });

    expect(contributionMonthsForStartAge(0)).toBe(216);
    expect(through18.principal).toBe(21_600);
    expect(through18.balance).toBe(21_600);
    expect(through30.principal).toBe(21_600);
    expect(through30.balance).toBe(21_600);
  });

  it("computes the default birth, $100/mo, seed-on, 7% path with monthly compounding", () => {
    const snapshot = snapshotClock(defaultClockInputs());

    expect(snapshot.at18.principal).toBe(1_000 + 100 * 216);
    expect(Math.round(snapshot.at18.balance)).toBe(46_585);
    expect(Math.round(snapshot.at30.balance)).toBe(107_644);
    expect(Math.round(snapshot.at65.balance)).toBe(1_238_569);
    expect(snapshot.at30.balance).toBeGreaterThan(snapshot.at18.balance);
    expect(snapshot.at65.balance).toBeGreaterThan(snapshot.at30.balance);
    expect(growthSharePercent(snapshot.at65)).toBeGreaterThan(50);
  });

  it("clamps URL query params to age 0-18 and monthly $0-$500", () => {
    expect(clampClockAge(-4)).toBe(0);
    expect(clampClockAge(21)).toBe(18);
    expect(clampClockMonthly(-10)).toBe(0);
    expect(clampClockMonthly(999)).toBe(500);
    expect(clampClockMonthly(110)).toBe(100);

    expect(parseClockSearchParams({ age: "0", monthly: "100" })).toEqual({
      startAge: 0,
      monthly: 100,
    });
    expect(parseClockSearchParams({ age: "99", monthly: "-20" })).toEqual({
      startAge: 18,
      monthly: 0,
    });
    expect(parseClockSearchParams({})).toEqual({
      startAge: 0,
      monthly: 100,
    });
  });

  it("delays both the optional seed and monthly habit for a 5-year wait", () => {
    const started = snapshotClock(
      defaultClockInputs({ startAge: 0, monthly: 100, seedOn: true }),
    );
    const delayedSeedAndHabit = projectClockBalance({
      startAge: 5,
      monthly: 100,
      seedOn: true,
      annualRate: 0.07,
      targetAge: 65,
    });
    const delayedHabitOnly = projectClockBalance({
      startAge: 5,
      monthly: 100,
      seedOn: false,
      annualRate: 0.07,
      targetAge: 65,
    });
    const seedKeptAtBirth = projectClockBalance({
      startAge: 0,
      monthly: 100,
      seedOn: true,
      annualRate: 0.07,
      targetAge: 65,
    });

    expect(started.delayedStartAge).toBe(5);
    expect(started.delayedFiveYearsAt65.balance).toBeCloseTo(
      delayedSeedAndHabit.balance,
      8,
    );
    expect(started.delayedFiveYearsAt65.principal).toBe(1_000 + 100 * 13 * 12);
    expect(delayedSeedAndHabit.balance).toBeGreaterThan(delayedHabitOnly.balance);
    expect(started.costOfWaitingFiveYears).toBeCloseTo(
      seedKeptAtBirth.balance - delayedSeedAndHabit.balance,
      8,
    );
    expect(started.costOfWaitingFiveYears).toBeGreaterThan(0);
  });

  it("treats a wait past age 18 as no monthly contributions, with the seed delayed too", () => {
    const snapshot = snapshotClock(
      defaultClockInputs({ startAge: 14, monthly: 100, seedOn: true }),
    );

    expect(snapshot.delayedStartAge).toBe(19);
    expect(snapshot.delayedFiveYearsAt65.contributionMonths).toBe(0);
    expect(snapshot.delayedFiveYearsAt65.principal).toBe(1_000);
    expect(snapshot.costOfWaitingFiveYears).toBeGreaterThan(0);
  });

  it("measures the Act 3 wait penalty against starting at birth", () => {
    const snapshot = snapshotClock(defaultClockInputs({ startAge: 3 }));

    expect(snapshot.waitFromBirthAt65).toBeCloseTo(
      snapshot.birthAt65.balance - snapshot.at65.balance,
      8,
    );
    expect(formatWaitPenaltyCallout({ years: 0, amount: 0 })).toBe(
      "Starting at birth. No years lost to waiting.",
    );
    expect(formatWaitPenaltyCallout({ years: 1, amount: 1234.4 })).toBe(
      "Waiting 1 year erases $1,234 in illustrative compounding growth.",
    );
    expect(formatWaitPenaltyCallout({ years: 3, amount: 50_000 })).toBe(
      "Waiting 3 years erases $50,000 in illustrative compounding growth.",
    );
  });

  it("keeps every scale-grid square at least 6px with 2px gaps on 375px mobile", () => {
    const layout = maxSquaresForWidth(
      CLOCK_MOBILE_WIDTH_PX,
      preferredSquarePx(CLOCK_MOBILE_WIDTH_PX),
    );
    expect(layout.squarePx).toBeGreaterThanOrEqual(CLOCK_SQUARE_MIN_PX);
    expect(CLOCK_SQUARE_GAP_PX).toBe(2);

    const defaultBalance = snapshotClock(defaultClockInputs()).at65.balance;
    const squareValue = chooseSquareValue({
      balance: defaultBalance,
      widthPx: CLOCK_MOBILE_WIDTH_PX,
    });
    expect([1_000, 5_000, 10_000]).toContain(squareValue);
    expect(squaresForAmount(defaultBalance, squareValue)).toBeGreaterThan(0);

    const tuition = realLifeMilestonesReached(40_000);
    expect(tuition.map((item) => item.cutoffLabel)).toContain("$40k+");
    expect(realLifeMilestonesReached(100_000).map((item) => item.id)).toEqual(
      expect.arrayContaining(["tuition", "home"]),
    );
    expect(realLifeMilestonesReached(1_000_000).map((item) => item.cutoffLabel)).toEqual(
      ["$40k+", "$100k+", "$500k+", "$1M+"],
    );
  });

  it("keeps the optional receipt name local and formats the share summary", () => {
    expect(sanitizeClockName("  Ada Lovelace Extra Long Name  ")).toHaveLength(20);
    expect(receiptDisplayName("")).toBe("My Kid");
    expect(formatTimer(0)).toBe("00:00");
    expect(formatTimer(75)).toBe("01:15");
    expect(
      buildShareSummary({
        name: "My Kid",
        startAge: 0,
        monthly: 100,
        balance65: 1_238_569,
      }),
    ).toBe(
      [
        "My Kid's compounding clock, set at age 0.",
        "$100/mo through 18. Illustrative $1,238,569 at 65.",
        "Same habit. More years. The clock does the heavy lifting.",
        "dadledger.com/tools/compounding-clock",
      ].join("\n"),
    );
    expect(auditCtaCopy(100)).toContain("$100/mo");
    expect(auditCtaCopy(0)).toContain("start this clock");
  });
});

function readSrc(relativePath: string): string {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

describe("compounding clock page polish", () => {
  it("keeps the 48-word SSR entity summary with Ryan Fields-Spack in the quiet close", () => {
    const page = readSrc("src/app/tools/compounding-clock/page.tsx");
    const summaryMatch = page.match(
      /const ENTITY_SUMMARY =\s*"([^"]+)"/,
    );
    expect(summaryMatch?.[1]?.split(/\s+/)).toHaveLength(48);
    expect(page).toContain("Ryan Fields-Spack");
    expect(page).toContain("faqPageSchema(compoundingClockFaqs)");
    expect(page).toContain("breadcrumbSchema(crumbs)");
    expect(page).toContain("SoftwareApplication");
    expect(page.lastIndexOf("{ENTITY_SUMMARY}")).toBeGreaterThan(
      page.indexOf("<CompoundingClockApp"),
    );
    expect(page.indexOf("{ENTITY_SUMMARY}")).toBeGreaterThan(
      page.indexOf("cc-hero"),
    );
    expect(page).toContain("Education, not financial advice.");
    expect(page).not.toContain("next/image");
    expect(page).not.toContain("LLC");
  });

  it("reuses homepage motion primitives and keeps locked clock behaviors", () => {
    const page = readSrc("src/app/tools/compounding-clock/page.tsx");
    const app = readSrc("src/components/compounding-clock-app.tsx");
    const css = readSrc("src/app/tools/compounding-clock/compounding-clock.css");
    const monument = readSrc("src/components/clock-opening-monument.tsx");

    expect(page).toContain("ClockOpeningMonument");
    expect(page).toContain("ScrollReveal");
    expect(app).toContain("AnimatedNumber");
    expect(app).toContain("ScrollReveal");
    expect(app).toContain("document.visibilityState");
    expect(app).toContain("Download Receipt PNG");
    expect(app).toContain("Copy Summary for X");
    expect(app).toContain("VERIFIED · BANK OF DAD");
    expect(app).toContain("$ Dollars");
    expect(app).toContain("Real Life");
    expect(app).toContain("fillProgress");
    expect(monument).toContain("Annual compounding");
    expect(monument).toContain("prefers-reduced-motion");
    expect(css).toContain("100svh");
    expect(css).toContain("clamp(4.5rem, 9.5vw, 9rem)");
    expect(css).toContain("clamp(3rem, 7.5vw, 5.75rem)");
    expect(css).toContain("prefers-reduced-motion");
    expect(app).not.toContain("next/image");
  });
});
