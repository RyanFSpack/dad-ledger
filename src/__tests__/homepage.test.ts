import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  HOME_DAD_KIT_LINE,
  HOME_ENTITY_SUMMARY,
  HOME_H1,
  HOME_HERO_SUBHEAD,
  HOME_KICKER,
  HOME_LEDGER_CTA_AUDIT,
  HOME_LEDGER_CTA_CASH,
  HOME_LEDGER_CTA_CLOCK,
  HOME_LEDGER_CTA_NONE,
  HOME_LEDGER_SWITCH_BILLS,
  HOME_LEDGER_SWITCH_CASH,
  HOME_LEDGER_SWITCH_CLOCK,
  HOME_SERIES_FEATURE,
  HOME_SERIES_TILES,
  HOME_WHY_STORY,
  householdLedgerCta,
  householdLedgerTotal,
} from "@/data/homepage-copy";
import { homeFaqs } from "@/data/page-faqs";
import {
  defaultClockInputs,
  formatClockUsd,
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

const HOMEPAGE_FILES = [
  "src/app/page.tsx",
  "src/data/homepage-copy.ts",
  "src/components/home-household-ledger.tsx",
  "src/app/homepage.css",
  "src/components/scroll-reveal.tsx",
  "src/components/animated-number.tsx",
] as const;

describe("homepage HQ v3", () => {
  it("keeps the approved hero, bio, guides, and ledger copy", () => {
    expect(HOME_H1).toBe("Run your household like a bank.");
    expect(HOME_KICKER).toBe("THE DAD LEDGER · BANK OF DAD HQ");
    expect(HOME_HERO_SUBHEAD).toBe(
      "Plain-language money for dads: plug the leaks, grow the savings, start the kids early.",
    );
    expect(HOME_ENTITY_SUMMARY.split(/\s+/)).toHaveLength(46);
    expect(HOME_WHY_STORY).toHaveLength(5);
    expect(HOME_WHY_STORY.join(" ")).toContain("Community College of Aurora");
    expect(HOME_WHY_STORY.join(" ")).toContain(
      "27 years in EMS, fire, emergency, and crisis management",
    );
    expect(HOME_WHY_STORY.join(" ")).toContain("13 of them as a paramedic");
    expect(HOME_WHY_STORY.join(" ")).toContain("debt-free home");
    expect(HOME_WHY_STORY.join(" ")).not.toContain("20+ year paramedic");
    expect(HOME_WHY_STORY.join(" ")).not.toContain("Aurora Community College");
    expect(HOME_SERIES_FEATURE.title).toContain("SpaceX Shares");
    expect(HOME_SERIES_FEATURE.title).toContain("Trump Accounts");
    expect(HOME_SERIES_FEATURE.dek).toContain("SpaceX shares");
    expect(HOME_SERIES_FEATURE.dek).toContain("Trump Accounts");
    expect(HOME_SERIES_TILES.map((tile) => tile.issue)).toEqual([
      "ISSUE 01",
      "ISSUE 02",
      "ISSUE 03",
      "ISSUE 04",
    ]);
    expect(HOME_LEDGER_SWITCH_BILLS).toBe(
      "Unshopped bills or insurance (12+ mo)",
    );
    expect(HOME_LEDGER_SWITCH_CASH).toBe(
      "Emergency cash sitting in a big-bank account",
    );
    expect(HOME_LEDGER_SWITCH_CLOCK).toBe(
      "Kid's investing clock isn't automated yet",
    );
    expect(HOME_DAD_KIT_LINE).toContain("dadkitcheck.com");
  });

  it("routes the 3-switch household ledger from live default math", () => {
    const savings = calculateSavingsYieldGap({
      balance: SAVINGS_YIELD_DEFAULTS.balance,
      currentApyPercent: SAVINGS_YIELD_DEFAULTS.currentApyPercent,
      targetApyPercent: SAVINGS_YIELD_DEFAULTS.targetApyPercent,
      monthlyContribution: SAVINGS_YIELD_DEFAULTS.monthlyContribution,
      years: SAVINGS_YIELD_DEFAULTS.years,
    });
    expect(formatUsdExact(savings.annualGap)).toBe("$385.00");

    expect(
      householdLedgerCta({ bills: false, cash: false, clock: false }),
    ).toEqual({
      label: HOME_LEDGER_CTA_NONE,
      href: "/rate-audit",
    });
    expect(
      householdLedgerCta({ bills: true, cash: false, clock: false }),
    ).toEqual({
      label: HOME_LEDGER_CTA_AUDIT,
      href: "/rate-audit",
    });
    expect(
      householdLedgerCta({ bills: false, cash: true, clock: false }),
    ).toEqual({
      label: HOME_LEDGER_CTA_CASH,
      href: "/tools/savings-yield-gap-calculator",
    });
    expect(
      householdLedgerCta({ bills: false, cash: false, clock: true }),
    ).toEqual({
      label: HOME_LEDGER_CTA_CLOCK,
      href: "/tools/compounding-clock",
    });
    expect(
      householdLedgerCta({ bills: false, cash: true, clock: true }),
    ).toEqual({
      label: HOME_LEDGER_CTA_AUDIT,
      href: "/rate-audit",
    });
    expect(
      householdLedgerCta({ bills: true, cash: true, clock: true }),
    ).toEqual({
      label: HOME_LEDGER_CTA_AUDIT,
      href: "/rate-audit",
    });

    expect(
      householdLedgerTotal(
        { bills: false, cash: false, clock: false },
        savings.annualGap,
      ),
    ).toBe(0);
    expect(
      householdLedgerTotal(
        { bills: true, cash: false, clock: true },
        savings.annualGap,
      ),
    ).toBe(1800);
    expect(
      householdLedgerTotal(
        { bills: false, cash: true, clock: false },
        savings.annualGap,
      ),
    ).toBe(savings.annualGap);
    expect(
      householdLedgerTotal(
        { bills: true, cash: true, clock: true },
        savings.annualGap,
      ),
    ).toBe(1800 + savings.annualGap);

    const clock = snapshotClock(defaultClockInputs());
    expect(formatClockUsd(clock.at65.balance)).toBe("$1,238,569");
  });

  it("keeps homepage FAQ text identical to the locked homeFaqs", () => {
    expect(homeFaqs).toHaveLength(4);
    expect(homeFaqs[1]?.answer).toContain(site.bio);
    expect(homeFaqs[1]?.answer).toContain("Community College of Aurora");
  });

  it("keeps SSR entity summary, native FAQ details, and no clock-page duplication", () => {
    for (const file of HOMEPAGE_FILES) {
      const source = readSrc(file);
      expect(source).not.toContain("Coming soon");
      expect(source).not.toContain("20+ year paramedic");
      expect(source).not.toContain("The clock does the heavy lifting.");
      expect(source).not.toContain("$81,273");
      expect(source).not.toContain("$14,974");
      expect(source).not.toContain("81273");
      expect(source).not.toContain("14974");
    }

    const page = readSrc("src/app/page.tsx");
    expect(page).toContain("HOME_ENTITY_SUMMARY");
    expect(page).toContain("snapshotClock");
    expect(page).toContain("calculateSavingsYieldGap");
    expect(page).toContain("homeFaqs");
    expect(page).toContain("faqPageSchema(homeFaqs)");
    expect(page).toContain("HOME_DAD_LABEL");
    expect(page).toContain("<details");
    expect(page).toContain("<summary>");
    expect(page).not.toContain("FaqSection");
    expect(page).not.toContain("SignupForm");
    expect(page).not.toContain("contrastForStartAge");
    expect(page).not.toContain("HomeHeroStage");
    expect(page).not.toContain("HomeMiniLeakFinder");
    expect(page.lastIndexOf("{HOME_ENTITY_SUMMARY}")).toBeGreaterThan(
      page.indexOf("why-heading"),
    );

    const ledger = readSrc("src/components/home-household-ledger.tsx");
    expect(ledger).toContain('role="switch"');
    expect(ledger).toContain("aria-checked");
    expect(ledger).toContain("householdLedgerCta");
    expect(ledger).toContain("AnimatedNumber");
    expect(ledger).not.toContain("<canvas");
    expect(ledger).not.toContain("next/image");
    expect(readSrc("src/data/homepage-copy.ts")).toContain(
      "Run the Free 15-Minute Rate Audit →",
    );
  });
});
