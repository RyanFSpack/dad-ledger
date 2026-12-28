import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { iso8601Duration, personSchema, siteGraphSchema } from "@/lib/schema";
import { site } from "@/lib/site";

describe("SEO and AEO helpers", () => {
  it("allows public crawlers and points at the canonical sitemap", () => {
    const result = robots();
    expect(result.sitemap).toBe("https://www.dadledger.com/sitemap.xml");
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    const agents = rules.map((rule) => rule.userAgent).flat();
    expect(agents).toEqual(
      expect.arrayContaining([
        "*",
        "Googlebot",
        "Bingbot",
        "OAI-SearchBot",
        "GPTBot",
        "PerplexityBot",
        "ClaudeBot",
        "Google-Extended",
        "Applebot-Extended",
        "Amazonbot",
      ]),
    );
    for (const rule of rules) {
      expect(rule.allow).toBe("/");
      expect(rule.disallow).toEqual(
        expect.arrayContaining([
          "/rate-audit/app",
          "/rate-audit/thank-you",
          "/kajabi/",
        ]),
      );
    }
  });

  it("uses the verified host bio and only repo social profiles", () => {
    expect(site.host).toBe("Ryan Fields-Spack");
    expect(site.bio).toContain("27 years in EMS, fire, emergency, and crisis management");
    expect(site.bio).toContain("13 of them as a paramedic");
    expect(site.bio).toContain("former Aurora Fire Captain");
    expect(site.bio).toContain("Community College of Aurora");
    expect(site.bio).not.toContain("20+");
    expect(site.bio).not.toContain("Aurora Community College");

    const person = personSchema();
    expect(person.name).toBe("Ryan Fields-Spack");
    expect(person.sameAs).toEqual([
      "https://www.youtube.com/@TheDadLedger",
      "https://open.spotify.com/show/2ZAp5zuAneDUscecVumX1F",
    ]);

    const graph = siteGraphSchema();
    expect(graph["@graph"]).toHaveLength(3);
  });

  it("formats archive durations without inventing values", () => {
    expect(iso8601Duration(277)).toBe("PT4M37S");
    expect(iso8601Duration(447)).toBe("PT7M27S");
    expect(iso8601Duration(566)).toBe("PT9M26S");
    expect(iso8601Duration(568)).toBe("PT9M28S");
    expect(iso8601Duration(579)).toBe("PT9M39S");
    expect(iso8601Duration(0)).toBeUndefined();
  });

  it("publishes llms.txt files with canonical URLs and the verified bio", () => {
    const llms = readFileSync(
      path.join(process.cwd(), "public/llms.txt"),
      "utf8",
    );
    const full = readFileSync(
      path.join(process.cwd(), "public/llms-full.txt"),
      "utf8",
    );
    for (const file of [llms, full]) {
      expect(file.startsWith("# The Dad Ledger")).toBe(true);
      expect(file).toContain("https://www.dadledger.com/rate-audit");
      expect(file).toContain("https://www.dadledger.com/tools");
      expect(file).toContain(
        "https://www.dadledger.com/tools/savings-yield-gap-calculator",
      );
      expect(file).toContain(
        "https://www.dadledger.com/tools/compounding-clock",
      );
      expect(file).toContain(
        "https://www.dadledger.com/spacex-shares-trump-accounts",
      );
      expect(file).toContain("Ryan Fields-Spack");
      expect(file).toContain("Community College of Aurora");
      expect(file).not.toContain("Aurora Community College");
      expect(file).not.toContain("20+ year paramedic");
      expect(file).toContain(
        "https://www.dadledger.com/blog/raise-a-builder-spacex-ownership-part-3",
      );
      expect(file).toContain(
        "https://www.dadledger.com/blog/tesla-more-than-cars",
      );
      expect(file).toContain(
        "https://www.dadledger.com/blog/100k-silent-tax-money-leaks",
      );
      expect(file).toContain(
        "https://www.dadledger.com/blog/cybercab-fleet-business-for-dads",
      );
      expect(file).toContain(
        "https://www.dadledger.com/blog/1929-crash-three-money-rules",
      );
      expect(file).toContain(
        "https://www.dadledger.com/blog/us-strike-on-cuba-5ws",
      );
      expect(file).toContain("https://www.dadledger.com/episodes/pV_wdU7o1FU");
      expect(file).toContain("https://www.dadledger.com/episodes/N0iNvHJa10U");
      expect(file).toContain("https://www.dadledger.com/episodes/e9bYNmHOjzQ");
      expect(file).toContain("https://www.dadledger.com/episodes/boU_vijyLLg");
      expect(file).toContain("https://www.dadledger.com/episodes/-UKjPJjOPrQ");
      expect(file).toContain("https://www.dadledger.com/episodes/4V4CFtoBgZU");
      expect(file).not.toContain("SITE BUILDER NOTE");
      expect(file).not.toContain("EPISODE-DETAILS");
    }
  });
});
