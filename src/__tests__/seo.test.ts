import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getPost, getPosts } from "@/lib/blog";
import {
  buildVideoObjectSchema,
  titleBasedEpisodeDescription,
  videoObjectDescription,
} from "@/lib/episode-schema";
import { relatedLinksForEpisode } from "@/lib/episode-related";
import { iso8601Duration, personSchema, siteGraphSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import { excerpt } from "@/lib/text";
import {
  getAllYouTubeVideos,
  mergeYouTubeArchive,
  youtubeArchive,
} from "@/lib/video-archive";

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

  it("gives the three SpaceX posts distinct query-first titles and metas", () => {
    const twoShares = getPost("your-kid-owns-spacex-now-2-shares");
    const hundredX = getPost("spacex-100x-world-gdp-compounding");
    const deadline = getPost("spacex-shares-trump-accounts-app");

    expect(twoShares?.title).toBe("How Much Is 2 Shares of SpaceX Worth? Rules");
    expect(hundredX?.title).toBe("If SpaceX Hit 100x World GDP: Compounding");
    expect(deadline?.title).toBe("Deadline for SpaceX Trump Account Claims");

    const titles = [twoShares?.title, hundredX?.title, deadline?.title];
    expect(new Set(titles).size).toBe(3);
    expect(twoShares?.title.toLowerCase()).toContain(
      "how much is 2 shares of spacex worth",
    );
    expect(hundredX?.title.toLowerCase()).toContain(
      "if spacex hit 100x world gdp",
    );
    expect(deadline?.title.toLowerCase()).toContain(
      "deadline for spacex trump account",
    );

    for (const post of [twoShares, hundredX, deadline]) {
      expect(post?.description.length).toBeGreaterThanOrEqual(150);
      expect(post?.description.length).toBeLessThanOrEqual(160);
    }
  });

  it("sources VideoObject descriptions from the YouTube archive", () => {
    const archived = youtubeArchive.find((entry) => entry.id === "q2lN_tDvaCo");
    expect(archived?.description?.trim()).toBeTruthy();

    const video = mergeYouTubeArchive(youtubeArchive, []).find(
      (entry) => entry.id === "q2lN_tDvaCo",
    );
    expect(video).toBeTruthy();
    if (!video || !archived?.description) {
      throw new Error("missing archive video");
    }

    const description = videoObjectDescription(video);
    expect(description).toBe(excerpt(archived.description, 500));
    expect(buildVideoObjectSchema(video).description).toBe(description);

    const untitled = {
      id: "no-archive-desc",
      title: "Sample Episode",
      url: "https://www.youtube.com/watch?v=no-archive-desc",
      publishedAt: "2026-12-01T00:00:00Z",
      thumbnailUrl: "https://i.ytimg.com/vi/no-archive-desc/hqdefault.jpg",
    };
    expect(videoObjectDescription(untitled)).toBe(
      titleBasedEpisodeDescription("Sample Episode"),
    );
  });

  it("keeps the unavailable episode out of the sitemap and catalog", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("Network error");
      }),
    );
    const videos = await getAllYouTubeVideos();
    expect(videos.some((video) => video.id === "7tVZNc5T0IY")).toBe(false);

    const entries = await sitemap();
    expect(
      entries.some((entry) => entry.url.includes("/episodes/7tVZNc5T0IY")),
    ).toBe(false);

    const listing = readFileSync(
      path.join(process.cwd(), "src/app/episodes/page.tsx"),
      "utf8",
    );
    expect(listing).toContain("getAllYouTubeVideos");
    expect(listing).not.toContain("7tVZNc5T0IY");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("removes dadkitcheck.com from the 14 audited pages", () => {
    const files = [
      "src/app/page.tsx",
      "src/app/privacy/page.tsx",
      "content/blog/1929-crash-three-money-rules.md",
      "content/blog/us-strike-on-cuba-5ws.md",
      "content/blog/cybercab-fleet-business-for-dads.md",
      "content/blog/100k-silent-tax-money-leaks.md",
      "content/blog/raise-a-builder-spacex-ownership-part-3.md",
      "content/blog/tesla-more-than-cars.md",
      "content/blog/spacex-100x-world-gdp-compounding.md",
      "content/blog/starship-flight-16-ship-43-double-catch.md",
      "content/blog/starship-flight-16-booster-catch.md",
      "content/blog/your-kid-owns-spacex-now-2-shares.md",
      "content/blog/starship-flight-16-double-catch-flywheel.md",
      "content/blog/spacex-shares-trump-accounts-app.md",
    ];

    for (const file of files) {
      const source = readFileSync(path.join(process.cwd(), file), "utf8");
      expect(source.toLowerCase()).not.toContain("dadkitcheck.com");
    }
  });

  it("adds a Related block on episode pages from existing titles", () => {
    const page = readFileSync(
      path.join(process.cwd(), "src/app/episodes/[slug]/page.tsx"),
      "utf8",
    );
    expect(page).toContain(">Related<");
    expect(page).toContain("relatedLinksForEpisode");

    const videos = mergeYouTubeArchive(youtubeArchive, []);
    const video = videos.find((entry) => entry.id === "q2lN_tDvaCo");
    expect(video).toBeTruthy();
    if (!video) {
      throw new Error("missing sample episode");
    }

    const related = relatedLinksForEpisode(video, videos, getPosts());
    expect(related.length).toBeGreaterThanOrEqual(2);
    expect(related.length).toBeLessThanOrEqual(3);
    expect(related.every((item) => item.title.trim().length > 0)).toBe(true);
    expect(related.some((item) => item.href === `/episodes/${video.id}`)).toBe(
      false,
    );
  });
});
