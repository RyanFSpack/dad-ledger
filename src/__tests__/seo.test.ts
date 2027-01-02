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
  stripOffBrandMentions,
  titleBasedEpisodeDescription,
  videoObjectDescription,
} from "@/lib/episode-schema";
import { relatedLinksForEpisode } from "@/lib/episode-related";
import { clipMetaDescription } from "@/lib/metadata";
import {
  blogPostImageUrl,
  blogPostingSchema,
  faqPageSchema,
  iso8601Duration,
  personSchema,
  serializeJsonLd,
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
    expect(agents).not.toContain("GrokAgent");
    expect(agents).not.toContain("GrokBot");
  });

  it("keeps preview robots closed without adding a verified-agent bypass", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    expect(rules).toHaveLength(1);
    expect(rules[0]?.userAgent).toBe("*");
    expect(rules[0]?.disallow).toBe("/");
    expect(result.sitemap).toBeUndefined();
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
    const parsed = JSON.parse(serializeJsonLd(graph)) as {
      "@graph": Array<Record<string, unknown>>;
    };
    const organization = parsed["@graph"].find(
      (node) => node["@type"] === "Organization",
    );
    const website = parsed["@graph"].find((node) => node["@type"] === "WebSite");
    expect(organization).toMatchObject({
      name: "The Dad Ledger",
      url: "https://www.dadledger.com",
    });
    expect(organization?.logo).toMatchObject({
      "@type": "ImageObject",
      url: "https://www.dadledger.com/opengraph-image",
    });
    expect(website).toMatchObject({
      name: "The Dad Ledger",
      url: "https://www.dadledger.com",
      publisher: { "@id": "https://www.dadledger.com/#organization" },
    });
    expect(JSON.stringify(parsed).toLowerCase()).not.toContain("dadkitcheck.com");
    expect(JSON.stringify(parsed)).not.toContain("LLC");
  });

  it("emits valid BlogPosting JSON-LD and FAQPage only when a FAQ exists", () => {
    const posts = getPosts();
    expect(posts.length).toBeGreaterThan(0);

    for (const post of posts) {
      const schema = blogPostingSchema({
        title: post.title,
        description: post.description,
        path: `/blog/${post.slug}`,
        datePublished: post.date || undefined,
        image: blogPostImageUrl(post),
      });
      const parsed = JSON.parse(serializeJsonLd(schema)) as Record<
        string,
        unknown
      >;
      expect(parsed["@type"]).toBe("BlogPosting");
      expect(parsed.headline).toBe(post.title);
      expect(parsed.description).toBe(post.description);
      expect(parsed.image).toEqual(expect.stringMatching(/^https:\/\//));
      expect(parsed.url).toBe(`https://www.dadledger.com/blog/${post.slug}`);
      expect(parsed.datePublished).toBe(post.date);
      expect(parsed.author).toEqual({
        "@id": "https://www.dadledger.com/about#person",
      });
      expect(parsed.publisher).toEqual({
        "@id": "https://www.dadledger.com/#organization",
      });
      expect(JSON.stringify(parsed).toLowerCase()).not.toContain(
        "dadkitcheck.com",
      );

      const faqs = blogPostFaqs[post.slug] ?? [];
      if (faqs.length > 0) {
        const faq = faqPageSchema(faqs);
        expect(faq["@type"]).toBe("FAQPage");
        expect(faq.mainEntity).toHaveLength(faqs.length);
      } else {
        expect(blogPostFaqs[post.slug]).toBeUndefined();
      }
    }
  });

  it("emits required VideoObject fields from existing archive data", () => {
    const videos = mergeYouTubeArchive(youtubeArchive, []);
    expect(videos.length).toBeGreaterThan(0);

    for (const video of videos) {
      const schema = buildVideoObjectSchema(video);
      const parsed = JSON.parse(serializeJsonLd(schema)) as Record<
        string,
        unknown
      >;
      expect(parsed["@type"]).toBe("VideoObject");
      expect(parsed.name).toBe(video.title);
      expect(parsed.description).toEqual(expect.stringMatching(/\S/));
      expect(parsed.thumbnailUrl).toBe(video.thumbnailUrl);
      expect(parsed.uploadDate).toBe(video.publishedAt);
      expect(parsed.embedUrl).toBe(
        `https://www.youtube-nocookie.com/embed/${video.id}`,
      );
      expect(parsed.contentUrl).toBe(video.url);
      if (typeof video.durationSeconds === "number" && video.durationSeconds > 0) {
        expect(parsed.duration).toBe(iso8601Duration(video.durationSeconds));
        expect(String(parsed.duration)).toMatch(
          /^PT(?:\d+H)?(?:\d+M)?(?:\d+S)?$/,
        );
      } else {
        expect(parsed.duration).toBeUndefined();
      }
      expect(String(parsed.description).toLowerCase()).not.toContain(
        "dadkitcheck.com",
      );
    }
  });

  it("formats archive durations without inventing values", () => {
    expect(iso8601Duration(277)).toBe("PT4M37S");
    expect(iso8601Duration(447)).toBe("PT7M27S");
    expect(iso8601Duration(566)).toBe("PT9M26S");
    expect(iso8601Duration(568)).toBe("PT9M28S");
    expect(iso8601Duration(579)).toBe("PT9M39S");
    expect(iso8601Duration(588)).toBe("PT9M48S");
    expect(iso8601Duration(598)).toBe("PT9M58S");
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
        "https://www.dadledger.com/tools/cybercab-fleet",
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
      expect(file).toContain("https://www.dadledger.com/blog/optimus-gen-3");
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
      expect(file).toContain(
        "https://www.dadledger.com/blog/fednow-january-4-2027",
      );
      expect(file).toContain("https://www.dadledger.com/episodes/pV_wdU7o1FU");
      expect(file).toContain("https://www.dadledger.com/episodes/ABFYUYvoQWo");
      expect(file).toContain("https://www.dadledger.com/episodes/N0iNvHJa10U");
      expect(file).toContain("https://www.dadledger.com/episodes/e9bYNmHOjzQ");
      expect(file).toContain("https://www.dadledger.com/episodes/boU_vijyLLg");
      expect(file).toContain("https://www.dadledger.com/episodes/-UKjPJjOPrQ");
      expect(file).toContain("https://www.dadledger.com/episodes/4V4CFtoBgZU");
      expect(file).toContain("https://www.dadledger.com/episodes/bddvoJ-Thk8");
      expect(file).toContain("https://www.dadledger.com/episodes/F_G7bxlDMbA");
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
    expect(description).toBe(
      excerpt(stripOffBrandMentions(archived.description), 500),
    );
    expect(description.toLowerCase()).not.toContain("dadkitcheck.com");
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
    vi.unstubAllEnvs();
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
      "content/blog/optimus-gen-3.md",
      "content/blog/spacex-100x-world-gdp-compounding.md",
      "content/blog/starship-flight-16-ship-43-double-catch.md",
      "content/blog/starship-flight-16-booster-catch.md",
      "content/blog/your-kid-owns-spacex-now-2-shares.md",
      "content/blog/starship-flight-16-double-catch-flywheel.md",
      "content/blog/spacex-shares-trump-accounts-app.md",
      "content/blog/mkbhd-cybercab-see-the-future.md",
      "content/blog/fednow-january-4-2027.md",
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

  it("publishes the Ep36 companion essay, episode wiring, FAQ JSON-LD, and sitemap URLs", async () => {
    const post = getPost("optimus-gen-3");
    expect(post).toBeTruthy();
    expect(post?.title).toBe(
      "Tesla Optimus Gen 3: What It Showed and How Dads Can Prepare",
    );
    expect(post?.description).toBe(
      "Tesla showed Optimus Gen 3 on December 31, 2026. See what the robot demonstrated, which timelines are only projections, and how families can prepare at home.",
    );
    expect(post?.date).toBe("2026-12-31");
    expect(post?.youtubeId).toBe("ABFYUYvoQWo");
    expect(post?.content).toContain(
      '<LiteYouTube id="ABFYUYvoQWo" title="20,000 Robots a Week? Optimus Gen 3 Is Here" />',
    );
    expect(post?.content).toContain("Education, not financial advice.");
    expect(post?.content).toContain("Rate & Bill Check");
    expect(post?.content.toLowerCase()).not.toContain("dadkitcheck.com");
    expect(post?.content).not.toContain("SITE BUILDER NOTE");
    expect(post?.content).not.toContain("EPISODE-DETAILS");
    expect(post?.content).not.toContain("FAQ JSON-LD");

    expect(companionPostByVideoId.ABFYUYvoQWo).toBe("optimus-gen-3");
    expect(episodeDetails.ABFYUYvoQWo?.directAnswer).toContain(
      "Optimus Gen 3 robots playing soccer",
    );
    expect(episodeDetails.ABFYUYvoQWo?.asOf).toBe("2026-12-31");

    const faqs = blogPostFaqs["optimus-gen-3"];
    expect(faqs).toHaveLength(5);
    expect(episodeFaqs.ABFYUYvoQWo).toBe(faqs);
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
        (entry) => entry.url === "https://www.dadledger.com/blog/optimus-gen-3",
      ),
    ).toBe(true);
    expect(
      entries.some(
        (entry) =>
          entry.url === "https://www.dadledger.com/episodes/ABFYUYvoQWo",
      ),
    ).toBe(true);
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

  it("publishes the Ep35 companion essay, episode wiring, FAQ JSON-LD, and sitemap URLs", async () => {
    const post = getPost("fednow-january-4-2027");
    expect(post).toBeTruthy();
    expect(post?.title).toBe(
      "FedNow on January 4, 2027: What Changes, Who It Affects, and Five Moves for Your Family",
    );
    expect(post?.date).toBe("2027-01-02");
    expect(post?.youtubeId).toBe("F_G7bxlDMbA");
    expect(post?.content).toContain(
      '<LiteYouTube id="F_G7bxlDMbA" title="January 4: 2,000+ Banks Unlock a New Way to Move Money" />',
    );
    expect(post?.content).toContain("Education, not financial advice.");
    expect(post?.content).toContain("Rate & Bill Check");
    expect(post?.content.toLowerCase()).not.toContain("dadkitcheck.com");
    expect(post?.content).not.toContain("SITE BUILDER NOTE");
    expect(post?.content).not.toContain("EPISODE-DETAILS");
    expect(post?.content).not.toContain("FAQ JSON-LD");
    expect(post?.content).not.toContain("VIDEO PLACEHOLDER");
    expect(post?.content).not.toContain("TBD");

    expect(companionPostByVideoId.F_G7bxlDMbA).toBe("fednow-january-4-2027");
    expect(episodeDetails.F_G7bxlDMbA?.directAnswer).toContain(
      "Starting Monday, January 4, 2027",
    );
    expect(episodeDetails.F_G7bxlDMbA?.asOf).toBe("2026-12-31");
    expect(episodeDetails.F_G7bxlDMbA?.sources).toHaveLength(19);

    const faqs = blogPostFaqs["fednow-january-4-2027"];
    expect(faqs).toHaveLength(5);
    expect(episodeFaqs.F_G7bxlDMbA).toBe(faqs);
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

    const archived = youtubeArchive.find((entry) => entry.id === "F_G7bxlDMbA");
    expect(archived).toMatchObject({
      id: "F_G7bxlDMbA",
      title: "January 4: 2,000+ Banks Unlock a New Way to Move Money",
      published_at: "2027-01-02T15:00:00Z",
      duration_seconds: 579,
      is_short: false,
    });
    expect(archived?.description?.trim() ?? "").toBe("");

    const video = mergeYouTubeArchive(youtubeArchive, []).find(
      (entry) => entry.id === "F_G7bxlDMbA",
    );
    expect(video).toBeTruthy();
    if (!video) {
      throw new Error("missing Ep35 archive video");
    }
    expect(videoObjectDescription(video)).toBe(
      titleBasedEpisodeDescription(video.title),
    );
    expect(
      videoObjectDescription(video, episodeDetails.F_G7bxlDMbA),
    ).toBe(episodeDetails.F_G7bxlDMbA?.directAnswer);
    expect(buildVideoObjectSchema(video).description).toBe(
      titleBasedEpisodeDescription(video.title),
    );
    expect(
      buildVideoObjectSchema(video, episodeDetails.F_G7bxlDMbA).description,
    ).toBe(episodeDetails.F_G7bxlDMbA?.directAnswer);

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
          "https://www.dadledger.com/blog/fednow-january-4-2027",
      ),
    ).toBe(true);
    expect(
      entries.some(
        (entry) =>
          entry.url === "https://www.dadledger.com/episodes/F_G7bxlDMbA",
      ),
    ).toBe(true);

    const llms = readFileSync(
      path.join(process.cwd(), "public/llms.txt"),
      "utf8",
    );
    const full = readFileSync(
      path.join(process.cwd(), "public/llms-full.txt"),
      "utf8",
    );
    for (const file of [llms, full]) {
      expect(file).toContain(
        "https://www.dadledger.com/blog/fednow-january-4-2027",
      );
      expect(file).toContain("https://www.dadledger.com/episodes/F_G7bxlDMbA");
      expect(file.toLowerCase()).not.toContain("dadkitcheck.com");
    }
  });
});
