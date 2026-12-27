import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  HOME_CONTRAST_BIRTH,
  HOME_CONTRAST_CALLOUT,
  HOME_CONTRAST_DELAYED,
  HOME_DAD_KIT_LINE,
  HOME_ENTITY_SUMMARY,
  HOME_H1,
  HOME_KICKER,
  HOME_MINI_LEAK_BOXES,
  HOME_SERIES_FEATURE,
  HOME_WHY_STORY,
} from "@/data/homepage-copy";
import { homeFaqs } from "@/data/page-faqs";
import {
  defaultClockInputs,
  formatClockUsd,
  openingContrast,
  snapshotClock,
} from "@/lib/compounding-clock";
import {
  calculateSavingsYieldGap,
  formatUsdExact,
  SAVINGS_YIELD_DEFAULTS,
} from "@/lib/savings-yield-gap";
import { site } from "@/lib/site";

function readSrc(relativePath: string): string {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

describe("homepage revamp", () => {
  it("keeps the approved hero, bio, and series copy", () => {
    expect(HOME_H1).toBe("The clock does the heavy lifting.");
    expect(HOME_KICKER).toContain("The Dad Ledger");
    expect(HOME_ENTITY_SUMMARY.split(/\s+/)).toHaveLength(46);
    expect(HOME_CONTRAST_BIRTH).toBe("$1,000 at birth → $81,273 at age 65");
    expect(HOME_CONTRAST_DELAYED).toBe("$1,000 at age 25 → $14,974 at age 65");
    expect(HOME_CONTRAST_CALLOUT).toContain("5.4×");
    expect(HOME_WHY_STORY.join(" ")).toContain("Community College of Aurora");
    expect(HOME_WHY_STORY.join(" ")).not.toContain("20+ year paramedic");
    expect(HOME_WHY_STORY.join(" ")).not.toContain("Aurora Community College");
    expect(HOME_SERIES_FEATURE.title).toContain("SpaceX Shares");
    expect(HOME_SERIES_FEATURE.title).toContain("Trump Accounts");
    expect(HOME_SERIES_FEATURE.dek).toContain("SpaceX shares");
    expect(HOME_SERIES_FEATURE.dek).toContain("Trump Accounts");
    expect(HOME_DAD_KIT_LINE).toContain("dadkitcheck.com");
    expect(HOME_MINI_LEAK_BOXES).toHaveLength(3);
  });

  it("computes homepage figures from the live math helpers", () => {
    const contrast = openingContrast();
    expect(contrast.birthDisplay).toBe(81_273);
    expect(contrast.delayedDisplay).toBe(14_974);
    expect(contrast.ratioDisplay).toBe(5.4);

    const clock = snapshotClock(defaultClockInputs());
    expect(formatClockUsd(clock.at65.balance)).toBe("$1,238,569");

    const savings = calculateSavingsYieldGap({
      balance: SAVINGS_YIELD_DEFAULTS.balance,
      currentApyPercent: SAVINGS_YIELD_DEFAULTS.currentApyPercent,
      targetApyPercent: SAVINGS_YIELD_DEFAULTS.targetApyPercent,
      monthlyContribution: SAVINGS_YIELD_DEFAULTS.monthlyContribution,
      years: SAVINGS_YIELD_DEFAULTS.years,
    });
    expect(formatUsdExact(savings.annualGap)).toBe("$385.00");
  });

  it("keeps homepage FAQ text identical to the locked homeFaqs", () => {
    expect(homeFaqs).toHaveLength(4);
    expect(homeFaqs[1]?.answer).toContain(site.bio);
    expect(homeFaqs[1]?.answer).toContain("Community College of Aurora");
  });

  it("does not ship Coming soon, invented leak dollars, or opacity-gated hero text", () => {
    const files = [
      "src/app/page.tsx",
      "src/data/homepage-copy.ts",
      "src/components/home-clock-teaser.tsx",
      "src/components/home-mini-leak-finder.tsx",
    ];
    for (const file of files) {
      const source = readSrc(file);
      expect(source).not.toContain("Coming soon");
      expect(source).not.toContain("20+ year paramedic");
      expect(source).not.toContain("opacity: 0");
      expect(source).not.toContain("opacity:0");
    }

    const page = readSrc("src/app/page.tsx");
    expect(page).toContain("snapshotClock");
    expect(page).toContain("calculateSavingsYieldGap");
    expect(page).toContain("homeFaqs");
    expect(page).toContain("faqPageSchema(homeFaqs)");
    expect(page).not.toContain("SignupForm");
    expect(page).not.toContain("Illustrative monthly estimate");

    const leak = readSrc("src/components/home-mini-leak-finder.tsx");
    expect(leak).toContain("Boxes checked:");
    expect(leak).not.toContain("$[estimate]");
  });
});
