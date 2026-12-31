import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { companionPostByVideoId } from "@/data/companions";
import { episodeDetails } from "@/data/episode-details";
import { blogPostFaqs, episodeFaqs } from "@/data/page-faqs";
import { getPost, getPosts } from "@/lib/blog";
import {
  buildVideoObjectSchema,
  titleBasedEpisodeDescription,
  videoObjectDescription,
} from "@/lib/episode-schema";
import { relatedLinksForEpisode } from "@/lib/episode-related";
import { clipMetaDescription } from "@/lib/metadata";
import {
  faqPageSchema,
  iso8601Duration,
  personSchema,
  siteGraphSchema,
} from "@/lib/schema";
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
    expect(iso8601Duration(588)).toBe("PT9M48S");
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
      expect(file).toContain(
        "https://www.dadledger.com/blog/mkbhd-cybercab-see-the-future",
      );
      expect(file).toContain("https://www.dadledger.com/episodes/pV_wdU7o1FU");
      expect(file).toContain("https://www.dadledger.com/episodes/N0iNvHJa10U");
      expect(file).toContain("https://www.dadledger.com/episodes/e9bYNmHOjzQ");
      expect(file).toContain("https://www.dadledger.com/episodes/boU_vijyLLg");
      expect(file).toContain("https://www.dadledger.com/episodes/-UKjPJjOPrQ");
      expect(file).toContain("https://www.dadledger.com/episodes/4V4CFtoBgZU");
      expect(file).toContain("https://www.dadledger.com/episodes/bddvoJ-Thk8");
      expect(file).not.toContain("SITE BUILDER NOTE");
      expect(file).not.toContain("EPISODE-DETAILS");
    }
  });

  it("gives the three SpaceX posts distinct query-first titles and metas", () => {
    const twoShares = getPost("your-kid-owns-spacex-now-2-shares");
    const hundredX = getPost("spacex-100x-world-gdp-compounding");
    const claimPost = getPost("spacex-shares-trump-accounts-app");

    expect(twoShares?.title).toBe(
      "How Much Are 2 Shares of SpaceX Worth? Kids' Rules & Math",
    );
    expect(hundredX?.title).toBe(
      "If SpaceX Hit 100x World GDP: What 2 Shares Could Become",
    );
    expect(claimPost?.title).toBe(
      "SpaceX Shares for Kids: Who Qualifies and How to Claim",
    );

    const titles = [twoShares?.title, hundredX?.title, claimPost?.title];
    expect(new Set(titles).size).toBe(3);
    expect(twoShares?.title.toLowerCase()).toContain(
      "how much are 2 shares of spacex worth",
    );
    expect(hundredX?.title.toLowerCase()).toContain(
      "if spacex hit 100x world gdp",
    );
    expect(claimPost?.title.toLowerCase()).toContain(
      "spacex shares for kids",
    );

    expect(twoShares?.description).toBe(
      "How much is 2 shares of SpaceX worth? On December 21, 2026, certificates showed 2 shares valued at $308.00. Holding rule, tax catch, and compounding math.",
    );
    expect(hundredX?.description).toBe(
      "If SpaceX hit 100x world GDP, 2 shares worth $308 would equal about $1,885,033 before dilution. A thought experiment, plus a 7% compounding habit for kids.",
    );
    expect(claimPost?.description).toBe(
      "Kids born by December 31, 2026 may qualify for 2 SpaceX shares if their Trump Account is claimed by December 2028. Here's how to claim and what changed December 16.",
    );
    expect(clipMetaDescription(claimPost?.description ?? "")).toBe(
      claimPost?.description,
    );

    for (const post of [twoShares, hundredX, claimPost]) {
      expect(post?.title.toLowerCase()).not.toContain("deadline");
      expect(post?.description.toLowerCase()).not.toContain("deadline");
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

  it("removes dadkitcheck.com from the audited pages", () => {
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
      "content/blog/mkbhd-cybercab-see-the-future.md",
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

  it("publishes the Ep34 companion essay, episode wiring, FAQ JSON-LD, and sitemap URLs", async () => {
    const post = getPost("mkbhd-cybercab-see-the-future");
    expect(post).toBeTruthy();
    expect(post?.title).toBe(
      "MKBHD's Cybercab and How a Dad Sees the Future: Four Signals to Watch and Five Ways to Prepare Your Family",
    );
    expect(post?.date).toBe("2026-12-29");
    expect(post?.content).toContain('<LiteYouTube id="bddvoJ-Thk8"');
    expect(post?.content).toContain("Education, not financial advice.");
    expect(post?.content).toContain("Rate & Bill Check");
    expect(post?.content.toLowerCase()).not.toContain("dadkitcheck.com");
    expect(post?.content).not.toContain("SITE BUILDER NOTE");
    expect(post?.content).not.toContain("EPISODE-DETAILS");
    expect(post?.content).not.toContain("FAQ JSON-LD");

    expect(companionPostByVideoId["bddvoJ-Thk8"]).toBe(
      "mkbhd-cybercab-see-the-future",
    );
    expect(episodeDetails["bddvoJ-Thk8"]?.directAnswer).toContain(
      "Marques Brownlee (MKBHD)",
    );
    expect(episodeDetails["bddvoJ-Thk8"]?.asOf).toBe("2026-12-29");

    const faqs = blogPostFaqs["mkbhd-cybercab-see-the-future"];
    expect(faqs).toHaveLength(5);
    expect(episodeFaqs["bddvoJ-Thk8"]).toBe(faqs);
    for (const faq of faqs ?? []) {
      expect(post?.content).toContain(faq.question);
      expect(post?.content).toContain(faq.answer);
    }

    const schema = faqPageSchema(faqs ?? []);
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toEqual(
      (faqs ?? []).map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    );

    const blogPage = readFileSync(
      path.join(process.cwd(), "src/app/blog/[slug]/page.tsx"),
      "utf8",
    );
    const episodePage = readFileSync(
      path.join(process.cwd(), "src/app/episodes/[slug]/page.tsx"),
      "utf8",
    );
    expect(blogPage).toContain("<JsonLd data={faqPageSchema(faqs)} />");
    expect(episodePage).toContain("<JsonLd data={faqPageSchema(faqs)} />");
    const jsonLd = readFileSync(
      path.join(process.cwd(), "src/components/json-ld.tsx"),
      "utf8",
    );
    expect(jsonLd).toContain('type="application/ld+json"');

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("Network error");
      }),
    );
    const entries = await sitemap();
    expect(
      entries.some(
        (entry) =>
          entry.url ===
          "https://www.dadledger.com/blog/mkbhd-cybercab-see-the-future",
      ),
    ).toBe(true);
    expect(
      entries.some(
        (entry) =>
          entry.url === "https://www.dadledger.com/episodes/bddvoJ-Thk8",
      ),
    ).toBe(true);
  });
});
