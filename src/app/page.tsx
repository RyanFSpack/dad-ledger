import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { AnimatedNumber } from "@/components/animated-number";
import { HomeEpisodeThumb } from "@/components/home-episode-thumb";
import { HomeHouseholdLedger } from "@/components/home-household-ledger";
import { JsonLd } from "@/components/json-ld";
import { ScrollReveal } from "@/components/scroll-reveal";
import { companionPostByVideoId } from "@/data/companions";
import {
  HOME_ACT1_LABEL,
  HOME_ALL_EPISODES,
  HOME_ALL_ESSAYS,
  HOME_ALL_PODCAST,
  HOME_ALL_TOOLS_LINK,
  HOME_AUDIT_CARD_BLURB,
  HOME_AUDIT_CARD_LINK,
  HOME_AUDIT_CARD_TITLE,
  HOME_CLOCK_CARD_CAPTION,
  HOME_CLOCK_CARD_LINK,
  HOME_CLOCK_CARD_TEASER,
  HOME_CLOCK_CARD_TITLE,
  HOME_COMPANION_ESSAY,
  HOME_CONVERT_CTA,
  HOME_CONVERT_HEADING,
  HOME_CONVERT_LINE,
  HOME_CONVERT_NOTE,
  HOME_DAD_LABEL,
  HOME_DISCLOSURE,
  HOME_ENTITY_SUMMARY,
  HOME_FAQ_H2,
  HOME_FROM_THE_BLOG,
  HOME_GUIDES_H2,
  HOME_GUIDES_INTRO,
  HOME_GUIDES_LABEL,
  HOME_H1,
  HOME_HERO_SUBHEAD,
  HOME_IN_SHORT_ANSWER,
  HOME_IN_SHORT_LABEL,
  HOME_IN_SHORT_TAKEAWAYS,
  HOME_ISSUE_LINK,
  HOME_KICKER,
  HOME_LATEST_EPISODE_KICKER,
  HOME_LATEST_H2,
  HOME_LATEST_INTRO,
  HOME_LATEST_LABEL,
  HOME_MORE_ABOUT_RYAN,
  HOME_MORE_EPISODES,
  HOME_PODCAST_LISTEN,
  HOME_PODCAST_STRIP_PREFIX,
  HOME_SAVINGS_CARD_BLURB,
  HOME_SAVINGS_CARD_CAPTION,
  HOME_SAVINGS_CARD_LINK,
  HOME_SAVINGS_CARD_TITLE,
  HOME_SECONDARY_CTA,
  HOME_SERIES_FEATURE,
  HOME_SERIES_TILES,
  HOME_TITLE,
  HOME_TOOLS_H2,
  HOME_TOOLS_INTRO,
  HOME_TOOLS_LABEL,
  HOME_VIEW_EPISODE,
  HOME_WHY_H2,
  HOME_WHY_STORY,
} from "@/data/homepage-copy";
import { homeFaqs } from "@/data/page-faqs";
import { SAVINGS_YIELD_CALCULATOR_PATH } from "@/data/spacex-trump-accounts";
import { getPosts } from "@/lib/blog";
import {
  COMPOUNDING_CLOCK_PATH,
  defaultClockInputs,
  snapshotClock,
} from "@/lib/compounding-clock";
import { getPodcastEpisodes, getYouTubeVideos } from "@/lib/feeds";
import { formatPublishedDate } from "@/lib/format";
import { pageMeta } from "@/lib/metadata";
import {
  calculateSavingsYieldGap,
  formatUsdExact,
  SAVINGS_YIELD_DEFAULTS,
} from "@/lib/savings-yield-gap";
import { faqPageSchema, webPageSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import "./homepage.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const revalidate = 3600;

const HOME_DESCRIPTION = site.seoDescription;

export const metadata: Metadata = {
  ...pageMeta({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
  }),
  title: {
    absolute: HOME_TITLE,
  },
};

const CLOCK_DOTS = [
  "slate",
  "brass",
  "slate",
  "brass",
  "brass",
  "brass",
  "slate",
  "brass",
  "slate",
  "brass",
  "slate",
  "brass",
  "brass",
  "slate",
  "brass",
] as const;

export default async function HomePage() {
  const [videos, episodes] = await Promise.all([
    getYouTubeVideos(),
    getPodcastEpisodes(),
  ]);
  const posts = getPosts();
  const defaultSnapshot = snapshotClock(defaultClockInputs());
  const savingsDefault = calculateSavingsYieldGap({
    balance: SAVINGS_YIELD_DEFAULTS.balance,
    currentApyPercent: SAVINGS_YIELD_DEFAULTS.currentApyPercent,
    targetApyPercent: SAVINGS_YIELD_DEFAULTS.targetApyPercent,
    monthlyContribution: SAVINGS_YIELD_DEFAULTS.monthlyContribution,
    years: SAVINGS_YIELD_DEFAULTS.years,
  });
  const leadVideo = videos[0];
  const secondaryVideos = videos.slice(1, 4);
  const recentPosts = posts.slice(0, 3);
  const latestPodcast = episodes[0];
  const leadCompanion = leadVideo
    ? companionPostByVideoId[leadVideo.id]
    : undefined;
  const annualGapLabel = formatUsdExact(savingsDefault.annualGap);

  return (
    <div className={`home-v2 ${fraunces.variable} ${inter.variable}`}>
      <JsonLd
        data={webPageSchema({
          name: HOME_TITLE,
          description: HOME_DESCRIPTION,
          path: "/",
        })}
      />
      <JsonLd data={faqPageSchema(homeFaqs)} />

      <section
        className="home-hero home-navy"
        aria-labelledby="home-hero-heading"
      >
        <div className="home-wrap">
          <div>
            <p className="home-section-label">{HOME_ACT1_LABEL}</p>
            {leadVideo ? (
              <p className="mt-6">
                <Link
                  className="home-new-pill"
                  href={`/episodes/${leadVideo.id}`}
                  aria-label={`NEW · ${leadVideo.title} →`}
                >
                  <span>NEW · </span>
                  <span className="home-new-pill-title">{leadVideo.title}</span>
                  <span> →</span>
                </Link>
              </p>
            ) : null}
            <p className="home-kicker mt-6">{HOME_KICKER}</p>
            <h1 id="home-hero-heading" className="mt-4">
              {HOME_H1}
            </h1>
            <p className="home-hero-beat">{HOME_HERO_SUBHEAD}</p>
            <p className="mt-6">
              <Link className="home-text-link font-semibold" href="/episodes">
                {HOME_SECONDARY_CTA}
              </Link>
            </p>
          </div>
          <div>
            <HomeHouseholdLedger
              annualGap={savingsDefault.annualGap}
              annualGapLabel={annualGapLabel}
            />
            <p className="home-hero-caption">{HOME_DISCLOSURE}</p>
          </div>
        </div>
      </section>

      <section className="home-band home-cream" aria-labelledby="tools-heading">
        <div className="home-wrap">
          <ScrollReveal>
            <p className="home-section-label">{HOME_TOOLS_LABEL}</p>
            <h2 id="tools-heading" className="mt-6 text-4xl sm:text-5xl">
              {HOME_TOOLS_H2}
            </h2>
            <p className="mt-4 max-w-2xl text-lg">{HOME_TOOLS_INTRO}</p>
          </ScrollReveal>
          <ScrollReveal delayMs={40}>
            <article className="home-card home-bento-lead mt-10">
              <h3 className="home-display text-3xl sm:text-4xl">
                <Link className="home-text-link" href={COMPOUNDING_CLOCK_PATH}>
                  {HOME_CLOCK_CARD_TITLE}
                </Link>
              </h3>
              <p className="mt-4 max-w-2xl text-lg">{HOME_CLOCK_CARD_TEASER}</p>
              <div className="home-dot-motif" aria-hidden="true">
                {CLOCK_DOTS.map((tone, index) => (
                  <span
                    key={`${tone}-${index}`}
                    className={`home-dot home-dot-${tone}`}
                  />
                ))}
              </div>
              <AnimatedNumber
                className="home-giant"
                value={defaultSnapshot.at65.balance}
              />
              <p className="mt-3 text-sm">{HOME_CLOCK_CARD_CAPTION}</p>
              <p className="mt-5">
                <Link
                  className="home-text-link font-semibold"
                  href={COMPOUNDING_CLOCK_PATH}
                >
                  {HOME_CLOCK_CARD_LINK}
                </Link>
              </p>
            </article>
          </ScrollReveal>
          <ul className="mt-5 grid gap-5 md:grid-cols-2">
            <li>
              <ScrollReveal delayMs={90}>
                <article className="home-card h-full">
                  <h3 className="home-display text-2xl">
                    <Link
                      className="home-text-link"
                      href={SAVINGS_YIELD_CALCULATOR_PATH}
                    >
                      {HOME_SAVINGS_CARD_TITLE}
                    </Link>
                  </h3>
                  <p className="mt-4">{HOME_SAVINGS_CARD_BLURB}</p>
                  <AnimatedNumber
                    className="home-giant"
                    value={savingsDefault.annualGap}
                    format="usd-exact"
                  />
                  <p className="mt-3 text-sm">{HOME_SAVINGS_CARD_CAPTION}</p>
                  <p className="mt-5">
                    <Link
                      className="home-text-link font-semibold"
                      href={SAVINGS_YIELD_CALCULATOR_PATH}
                    >
                      {HOME_SAVINGS_CARD_LINK}
                    </Link>
                  </p>
                </article>
              </ScrollReveal>
            </li>
            <li>
              <ScrollReveal delayMs={140}>
                <article className="home-card h-full">
                  <h3 className="home-display text-2xl">
                    <Link className="home-text-link" href="/rate-audit">
                      {HOME_AUDIT_CARD_TITLE}
                    </Link>
                  </h3>
                  <p className="mt-4">{HOME_AUDIT_CARD_BLURB}</p>
                  <p className="mt-5">
                    <Link
                      className="home-text-link font-semibold"
                      href="/rate-audit"
                    >
                      {HOME_AUDIT_CARD_LINK}
                    </Link>
                  </p>
                </article>
              </ScrollReveal>
            </li>
          </ul>
          <p className="mt-8">
            <Link className="home-text-link font-semibold" href="/tools">
              {HOME_ALL_TOOLS_LINK}
            </Link>
          </p>
        </div>
      </section>

      <section className="home-band home-navy" aria-labelledby="guides-heading">
        <div className="home-wrap">
          <ScrollReveal>
            <p className="home-section-label">{HOME_GUIDES_LABEL}</p>
            <h2 id="guides-heading" className="mt-6 text-4xl sm:text-5xl">
              {HOME_GUIDES_H2}
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-slate-100">
              {HOME_GUIDES_INTRO}
            </p>
          </ScrollReveal>
          <ScrollReveal delayMs={40}>
            <article className="home-card home-feature-card mt-10">
              <p className="home-kicker">{HOME_SERIES_FEATURE.kicker}</p>
              <h3 className="home-display mt-3 text-3xl sm:text-5xl">
                <Link className="home-text-link" href={HOME_SERIES_FEATURE.href}>
                  {HOME_SERIES_FEATURE.title}
                </Link>
              </h3>
              <p className="mt-4 text-lg text-slate-100">
                {HOME_SERIES_FEATURE.dek}
              </p>
              <p className="mt-6">
                <Link
                  className="home-text-link font-semibold"
                  href={HOME_SERIES_FEATURE.href}
                >
                  {HOME_SERIES_FEATURE.link}
                </Link>
              </p>
            </article>
          </ScrollReveal>
          <ul className="mt-5 grid gap-5 md:grid-cols-2">
            {HOME_SERIES_TILES.map((tile, index) => (
              <li key={tile.href}>
                <ScrollReveal delayMs={80 + index * 50}>
                  <article className="home-card home-issue-card h-full">
                    <p className="home-issue-label">{tile.issue}</p>
                    <p className="home-kicker mt-3">{tile.kicker}</p>
                    <h3 className="home-display mt-3 text-2xl">
                      <Link className="home-text-link" href={tile.href}>
                        {tile.title}
                      </Link>
                    </h3>
                    <p className="mt-3 text-slate-100">{tile.dek}</p>
                    <p className="mt-5">
                      <Link
                        className="home-text-link font-semibold"
                        href={tile.href}
                      >
                        {HOME_ISSUE_LINK}
                      </Link>
                    </p>
                  </article>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-band home-cream" aria-labelledby="latest-heading">
        <div className="home-wrap">
          <ScrollReveal>
            <p className="home-section-label">{HOME_LATEST_LABEL}</p>
            <h2 id="latest-heading" className="mt-6 text-4xl sm:text-5xl">
              {HOME_LATEST_H2}
            </h2>
            <p className="mt-4 max-w-2xl text-lg">{HOME_LATEST_INTRO}</p>
          </ScrollReveal>

          <div className="home-magazine mt-10">
            {leadVideo ? (
              <ScrollReveal delayMs={40}>
                <article className="home-card home-feature-episode">
                  <Link href={`/episodes/${leadVideo.id}`}>
                    <HomeEpisodeThumb video={leadVideo} priority />
                  </Link>
                  <p className="home-kicker mt-5">{HOME_LATEST_EPISODE_KICKER}</p>
                  <h3 className="home-display mt-3 text-3xl">{leadVideo.title}</h3>
                  <p className="mt-3 text-sm">
                    <time dateTime={leadVideo.publishedAt}>
                      {formatPublishedDate(leadVideo.publishedAt)}
                    </time>
                  </p>
                  <p className="mt-5 flex flex-wrap gap-4">
                    <Link
                      className="home-text-link font-semibold"
                      href={`/episodes/${leadVideo.id}`}
                    >
                      {HOME_VIEW_EPISODE}
                    </Link>
                    {leadCompanion ? (
                      <Link
                        className="home-text-link font-semibold"
                        href={`/blog/${leadCompanion}`}
                      >
                        {HOME_COMPANION_ESSAY}
                      </Link>
                    ) : null}
                  </p>
                </article>
              </ScrollReveal>
            ) : (
              <FeedEmpty
                message="Videos from the channel feed will show here."
                href={site.youtubeUrl}
                label="Watch on YouTube"
              />
            )}

            <div className="home-magazine-stack">
              <ScrollReveal delayMs={70}>
                <p className="home-kicker">{HOME_MORE_EPISODES}</p>
                {secondaryVideos.length > 0 ? (
                  <ul className="home-text-stack">
                    {secondaryVideos.map((video) => (
                      <li key={video.id}>
                        <Link
                          className="home-text-link font-semibold"
                          href={`/episodes/${video.id}`}
                        >
                          {video.title}
                        </Link>
                        <time className="text-sm" dateTime={video.publishedAt}>
                          {formatPublishedDate(video.publishedAt)}
                        </time>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p className="mt-4">
                  <Link className="home-text-link font-semibold" href="/episodes">
                    {HOME_ALL_EPISODES}
                  </Link>
                </p>
              </ScrollReveal>

              <ScrollReveal delayMs={110}>
                <p className="home-kicker mt-8">{HOME_FROM_THE_BLOG}</p>
                {recentPosts.length > 0 ? (
                  <ul className="home-text-stack">
                    {recentPosts.map((post) => (
                      <li key={post.slug}>
                        <Link
                          className="home-text-link font-semibold"
                          href={`/blog/${post.slug}`}
                        >
                          {post.title}
                        </Link>
                        <time className="text-sm" dateTime={post.date}>
                          {formatPublishedDate(post.date)}
                        </time>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p className="mt-4">
                  <Link className="home-text-link font-semibold" href="/blog">
                    {HOME_ALL_ESSAYS}
                  </Link>
                </p>
              </ScrollReveal>
            </div>
          </div>

          <aside className="home-podcast-bar">
            <span>
              {HOME_PODCAST_STRIP_PREFIX}
              {latestPodcast ? ` · ${latestPodcast.title}` : ""}
              {" · "}
              <a
                className="home-text-link font-semibold"
                href={site.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {HOME_PODCAST_LISTEN}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </span>
            <Link className="home-text-link font-semibold" href="/podcast">
              {HOME_ALL_PODCAST}
            </Link>
          </aside>
        </div>
      </section>

      <section className="home-band home-navy" aria-labelledby="why-heading">
        <div className="home-wrap">
          <p className="home-section-label">{HOME_DAD_LABEL}</p>
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <ScrollReveal>
              <h2 id="why-heading" className="text-4xl sm:text-5xl">
                {HOME_WHY_H2}
              </h2>
              <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed text-slate-100">
                {HOME_WHY_STORY.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <p className="mt-6">
                <Link className="home-text-link font-semibold" href="/about">
                  {HOME_MORE_ABOUT_RYAN}
                </Link>
              </p>
            </ScrollReveal>
            <ScrollReveal delayMs={80}>
              <aside className="home-card home-audit-card">
                <h3 className="home-display text-3xl">{HOME_CONVERT_HEADING}</h3>
                <p className="mt-4 text-lg text-slate-100">{HOME_CONVERT_LINE}</p>
                <p className="mt-6">
                  <Link className="home-button home-button-brass" href="/rate-audit">
                    {HOME_CONVERT_CTA}
                  </Link>
                </p>
                <p className="mt-4 text-sm text-[#B8C0D4]">{HOME_CONVERT_NOTE}</p>
              </aside>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="home-band home-cream">
        <div className="home-wrap">
          <p className="max-w-3xl text-sm leading-relaxed text-[#3e4a45]">
            {HOME_ENTITY_SUMMARY}
          </p>
          <section
            className="mt-8 max-w-2xl border border-[#e6e0d6] bg-white p-5"
            aria-labelledby="in-short-heading"
          >
            <h2 id="in-short-heading" className="home-kicker">
              {HOME_IN_SHORT_LABEL}
            </h2>
            <p className="mt-3 leading-relaxed">{HOME_IN_SHORT_ANSWER}</p>
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm leading-relaxed">
              {HOME_IN_SHORT_TAKEAWAYS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="mt-12 max-w-2xl" aria-labelledby="faq-heading">
            <h2
              id="faq-heading"
              className="text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              {HOME_FAQ_H2}
            </h2>
            <div className="home-faq-list mt-6">
              {homeFaqs.map((faq) => (
                <details key={faq.question} className="home-faq">
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <p className="mt-10 max-w-xl text-sm leading-relaxed">
            Dad Kit Check: household gear and checklists live at{" "}
            <a
              className="home-text-link font-semibold"
              href={site.dadKitCheckUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              dadkitcheck.com
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  );
}

function FeedEmpty({
  message,
  href,
  label,
}: {
  message: string;
  href: string;
  label: string;
}) {
  return (
    <div className="mt-8 border border-dashed border-[#d6d1c7] bg-white px-6 py-10">
      <p className="max-w-xl">{message}</p>
      <p className="mt-5">
        <a
          className="home-text-link text-sm font-semibold"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </div>
  );
}
