import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  HOME_DAD_KIT_LINE,
  HOME_ENTITY_SUMMARY,
  HOME_H1,
  HOME_HERO_BEAT,
  HOME_MINI_LEAK_BOXES,
  HOME_SERIES_FEATURE,
  HOME_WHY_STORY,
} from "@/data/homepage-copy";
import { homeFaqs } from "@/data/page-faqs";
import {
  contrastForStartAge,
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
    expect(HOME_HERO_BEAT).toBe("Same $1,000. Same return. Just 25 more years.");
    expect(HOME_ENTITY_SUMMARY.split(/\s+/)).toHaveLength(46);
    expect(HOME_WHY_STORY).toHaveLength(2);
    expect(HOME_WHY_STORY.join(" ")).toContain("Community College of Aurora");
    expect(HOME_WHY_STORY.join(" ")).toContain("27 years in EMS, fire, emergency, and crisis management");
    expect(HOME_WHY_STORY.join(" ")).toContain("13 of them as a paramedic");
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

    const hero = contrastForStartAge(25);
    expect(hero.birthDisplay).toBe(81_273);
    expect(hero.delayedDisplay).toBe(14_974);
    expect(hero.ratioDisplay).toBe(5.4);

    const birthStart = contrastForStartAge(0);
    expect(birthStart.delayedDisplay).toBe(81_273);
    expect(birthStart.ratioDisplay).toBe(1);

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

  it("keeps the SSR entity summary, hero math, and no Coming soon text", () => {
    const files = [
      "src/app/page.tsx",
      "src/data/homepage-copy.ts",
      "src/components/home-hero-stage.tsx",
      "src/components/home-mini-leak-finder.tsx",
      "src/components/scroll-reveal.tsx",
      "src/components/animated-number.tsx",
    ];
    for (const file of files) {
      const source = readSrc(file);
      expect(source).not.toContain("Coming soon");
      expect(source).not.toContain("20+ year paramedic");
    }

    const page = readSrc("src/app/page.tsx");
    expect(page).toContain("HOME_ENTITY_SUMMARY");
    expect(page).toContain("contrastForStartAge");
    expect(page).toContain("snapshotClock");
    expect(page).toContain("calculateSavingsYieldGap");
    expect(page).toContain("homeFaqs");
    expect(page).toContain("faqPageSchema(homeFaqs)");
    expect(page).toContain("05 / THE DAD");
    expect(page).not.toContain("SignupForm");
    expect(page).not.toContain("Illustrative monthly estimate");
    expect(page.lastIndexOf("HOME_ENTITY_SUMMARY")).toBeGreaterThan(
      page.indexOf("HOME_IN_SHORT_LABEL") - 1,
    );
    expect(page.lastIndexOf("{HOME_ENTITY_SUMMARY}")).toBeGreaterThan(
      page.indexOf("why-heading"),
    );

    const hero = readSrc("src/components/home-hero-stage.tsx");
    expect(hero).toContain("contrastForStartAge");
    expect(hero).toContain("HOME_HERO_SLIDER_LABEL");
    expect(readSrc("src/data/homepage-copy.ts")).toContain(
      "Drag starting age: 0 → 25",
    );
    expect(hero).toContain("monthly=${CLOCK_DEFAULT_MONTHLY}");

    const leak = readSrc("src/components/home-mini-leak-finder.tsx");
    expect(leak).toContain("Boxes checked:");
    expect(leak).not.toContain("$[estimate]");
  });
});
