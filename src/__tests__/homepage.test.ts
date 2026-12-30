import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  HOME_DISCLOSURE,
  HOME_DOORS,
  HOME_ENTITY_SUMMARY,
  HOME_FIND_H2,
  HOME_GUIDE_CARDS,
  HOME_GUIDES_H2,
  HOME_H1,
  HOME_HERO_SUBHEAD,
  HOME_KICKER,
  HOME_LATEST_H2,
  HOME_MEET_H2,
  HOME_PRIMARY_CTA,
  HOME_SECONDARY_CTA,
  HOME_SERIES_FEATURE,
  HOME_START_HERE_LABEL,
  HOME_START_HERE_LINKS,
  HOME_WHY_STORY,
} from "@/data/homepage-copy";
import { homeFaqs } from "@/data/page-faqs";
import {
  defaultClockInputs,
  formatClockUsd,
  snapshotClock,
} from "@/lib/compounding-clock";
import { site } from "@/lib/site";

function readSrc(relativePath: string): string {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

const HOMEPAGE_FILES = [
  "src/app/page.tsx",
  "src/data/homepage-copy.ts",
  "src/app/homepage.css",
  "src/components/scroll-reveal.tsx",
  "src/components/animated-number.tsx",
] as const;

describe("simplified homepage", () => {
  it("keeps the approved front-door copy and verified bio", () => {
    expect(HOME_H1).toBe(
      "Plain-language money for dads building their kids' future.",
    );
    expect(HOME_KICKER).toBe("THE DAD LEDGER · DADS TEACHING DADS");
    expect(HOME_HERO_SUBHEAD).toBe(
      "Weekly video breakdowns, sourced guides, and free calculators on family wealth, Tesla, SpaceX, and household money — no hype, no jargon.",
    );
    expect(HOME_PRIMARY_CTA).toBe("Watch the Show");
    expect(HOME_SECONDARY_CTA).toBe("Explore Free Tools");
    expect(HOME_FIND_H2).toBe("What you'll find here");
    expect(HOME_DOORS.map((door) => door.title)).toEqual([
      "Watch",
      "Read",
      "Run the Numbers",
    ]);
    expect(HOME_GUIDES_H2).toBe("Start with these guides");
    expect(HOME_LATEST_H2).toBe("Latest episodes & essays");
    expect(HOME_MEET_H2).toBe("Meet Ryan");
    expect(HOME_ENTITY_SUMMARY.split(/\s+/)).toHaveLength(46);
    expect(HOME_WHY_STORY.join(" ")).toContain("Ryan Fields-Spack");
    expect(HOME_WHY_STORY.join(" ")).toContain("Community College of Aurora");
    expect(HOME_WHY_STORY.join(" ")).toContain(
      "27 years in EMS, fire, emergency, and crisis management",
    );
    expect(HOME_WHY_STORY.join(" ")).toContain("13 of them as a paramedic");
    expect(HOME_WHY_STORY.join(" ")).toContain("former Aurora Fire Captain");
    expect(HOME_WHY_STORY.join(" ")).toContain("debt-free home");
    expect(HOME_WHY_STORY.join(" ")).not.toContain("20+ year paramedic");
    expect(HOME_WHY_STORY.join(" ")).not.toContain("Aurora Community College");
    expect(HOME_SERIES_FEATURE.title).toContain("SpaceX Shares");
    expect(HOME_SERIES_FEATURE.title).toContain("Trump Accounts");
    expect(HOME_SERIES_FEATURE.dek).toContain("SpaceX shares");
    expect(HOME_SERIES_FEATURE.dek).toContain("Trump Accounts");
    expect(HOME_GUIDE_CARDS.map((card) => card.kicker)).toEqual([
      "Tesla for Dads",
      "Cybercab Fleet Math",
      "The $100,000 Silent Tax",
    ]);
    expect(HOME_DISCLOSURE).toBe("Education, not financial advice.");
    expect(HOME_START_HERE_LABEL).toBe("Start here");
    expect(HOME_START_HERE_LINKS.map((item) => item.href)).toEqual([
      "/blog/your-kid-owns-spacex-now-2-shares",
      "/blog/spacex-100x-world-gdp-compounding",
      "/blog/spacex-shares-trump-accounts-app",
    ]);
    expect(HOME_START_HERE_LINKS.map((item) => item.label)).toEqual([
      "How Much Are 2 Shares of SpaceX Worth? Kids' Rules & Math",
      "If SpaceX Hit 100x World GDP: What 2 Shares Could Become",
      "SpaceX Shares for Kids: Who Qualifies and How to Claim",
    ]);
    expect(
      HOME_START_HERE_LINKS.some((item) =>
        item.label.toLowerCase().includes("deadline"),
      ),
    ).toBe(false);
  });

  it("reads the compounding clock default balance from snapshotClock", () => {
    const clock = snapshotClock(defaultClockInputs());
    expect(formatClockUsd(clock.at65.balance)).toBe("$1,238,569");
  });

  it("keeps homepage FAQ text identical to the locked homeFaqs", () => {
    expect(homeFaqs).toHaveLength(4);
    expect(homeFaqs[1]?.answer).toContain(site.bio);
    expect(homeFaqs[1]?.answer).toContain("Community College of Aurora");
  });

  it("keeps SSR entity summary, native FAQ details, and no quiz or clock-hero duplication", () => {
    expect(
      existsSync(
        path.join(process.cwd(), "src/components/home-household-ledger.tsx"),
      ),
    ).toBe(false);

    for (const file of HOMEPAGE_FILES) {
      const source = readSrc(file);
      expect(source).not.toContain("Coming soon");
      expect(source).not.toContain("20+ year paramedic");
      expect(source).not.toContain("The clock does the heavy lifting.");
      expect(source).not.toContain("$81,273");
      expect(source).not.toContain("$14,974");
      expect(source).not.toContain("81273");
      expect(source).not.toContain("14974");
      expect(source).not.toContain("home-household-ledger");
      expect(source).not.toContain('role="switch"');
    }

    const page = readSrc("src/app/page.tsx");
    expect(page).toContain("HOME_ENTITY_SUMMARY");
    expect(page).toContain("snapshotClock");
    expect(page).toContain("HomeEpisodeThumb");
    expect(page).toContain("homeFaqs");
    expect(page).toContain("faqPageSchema(homeFaqs)");
    expect(page).toContain("HOME_MEET_H2");
    expect(page).toContain("<details");
    expect(page).toContain("<summary>");
    expect(page).toContain("/rate-audit");
    expect(page).toContain("HOME_START_HERE_LINKS");
    expect(page).not.toContain("dadkitcheck.com");
    expect(page).not.toContain("FaqSection");
    expect(page).not.toContain("SignupForm");
    expect(page).not.toContain("HomeHouseholdLedger");
    expect(page).not.toContain("contrastForStartAge");
    expect(page).not.toContain("HomeHeroStage");
    expect(page).not.toContain("HomeMiniLeakFinder");
    expect(page).not.toContain("home-audit-card");
    expect(page.lastIndexOf("{HOME_ENTITY_SUMMARY}")).toBeGreaterThan(
      page.indexOf("meet-heading"),
    );
  });
});
