import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { FaqSection } from "@/components/faq-section";
import { HomeClockTeaser } from "@/components/home-clock-teaser";
import { HomeEpisodeThumb } from "@/components/home-episode-thumb";
import { HomeMiniLeakFinder } from "@/components/home-mini-leak-finder";
import { JsonLd } from "@/components/json-ld";
import { companionPostByVideoId } from "@/data/companions";
import {
  HOME_ALL_EPISODES,
  HOME_ALL_ESSAYS,
  HOME_ALL_PODCAST,
  HOME_ALL_TOOLS_LINK,
  HOME_ANNUAL_COMPOUNDING_LABEL,
  HOME_CLOCK_CARD_BLURB,
  HOME_CLOCK_CARD_LINK,
  HOME_CLOCK_CARD_SAMPLE,
  HOME_CLOCK_CARD_TITLE,
  HOME_COMPANION_ESSAY,
  HOME_CONTRAST_BIRTH,
  HOME_CONTRAST_CALLOUT,
  HOME_CONTRAST_DELAYED,
  HOME_CONVERT_BODY,
  HOME_CONVERT_HEADING,
  HOME_CONVERT_NOTE,
  HOME_DISCLOSURE,
  HOME_ENTITY_SUMMARY,
  HOME_FAQ_H2,
  HOME_FROM_THE_BLOG,
  HOME_H1,
  HOME_IN_SHORT_ANSWER,
  HOME_IN_SHORT_LABEL,
  HOME_IN_SHORT_TAKEAWAYS,
  HOME_KICKER,
  HOME_LATEST_EPISODE_KICKER,
  HOME_LATEST_H2,
  HOME_LATEST_INTRO,
  HOME_LEAK_CARD_BLURB,
  HOME_LEAK_CARD_TITLE,
  HOME_MORE_ABOUT_RYAN,
  HOME_PODCAST_LABEL,
  HOME_PODCAST_LINE,
  HOME_PRIMARY_CTA,
  HOME_SAVINGS_CARD_BLURB,
  HOME_SAVINGS_CARD_LINK,
  HOME_SAVINGS_CARD_TITLE,
  HOME_SECONDARY_CTA,
  HOME_SERIES_FEATURE,
  HOME_SERIES_H2,
  HOME_SERIES_INTRO,
  HOME_SERIES_TILES,
  HOME_SPOTIFY_LINK,
  HOME_STORY_NOTE,
  HOME_SUBHEAD,
  HOME_TITLE,
  HOME_TOOLS_H2,
  HOME_TOOLS_INTRO,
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
  formatClockUsd,
  openingContrast,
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

export default async function HomePage() {
  const [videos, episodes] = await Promise.all([
    getYouTubeVideos(),
    getPodcastEpisodes(),
  ]);
  const posts = getPosts();
  const contrast = openingContrast();
  const delayedBarWidth = `${(contrast.delayedBalance / contrast.birthBalance) * 100}%`;
  const defaultSnapshot = snapshotClock(defaultClockInputs());
  const defaultClockAmount = formatClockUsd(defaultSnapshot.at65.balance);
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

      <section className="home-band home-navy" aria-labelledby="home-hero-heading">
        <div className="home-wrap">
          <p className="home-section-label">01 / THE CLOCK</p>
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
          <div>
            <p className="home-kicker">{HOME_KICKER}</p>
            <h1
              id="home-hero-heading"
              className="mt-4 max-w-3xl text-5xl leading-[1.05] sm:text-6xl"
            >
              {HOME_H1}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-100 sm:text-xl">
              {HOME_SUBHEAD}
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#B8C0D4]">
              {HOME_ENTITY_SUMMARY}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link className="home-button home-button-brass" href="/rate-audit">
                {HOME_PRIMARY_CTA}
              </Link>
              <Link className="home-text-link font-semibold" href="/episodes">
                {HOME_SECONDARY_CTA}
              </Link>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold tracking-wide text-[#D4AF37]">
              {HOME_ANNUAL_COMPOUNDING_LABEL}
            </p>
            <div className="mt-5 space-y-5">
              <div>
                <p className="home-num text-lg">{HOME_CONTRAST_BIRTH}</p>
                <div className="home-bar-track mt-2">
                  <div className="home-bar-fill" style={{ width: "100%" }} />
                </div>
              </div>
              <div>
                <p className="home-num text-lg">{HOME_CONTRAST_DELAYED}</p>
                <div className="home-bar-track mt-2">
                  <div
                    className="home-bar-fill home-bar-fill-muted"
                    style={{ width: delayedBarWidth }}
                  />
                </div>
              </div>
              <p className="home-num text-xl text-[#D4AF37]">
                {HOME_CONTRAST_CALLOUT}
              </p>
            </div>
            <HomeClockTeaser initialAmount={defaultClockAmount} />
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-[#B8C0D4]">
              {HOME_DISCLOSURE}
            </p>
          </div>
          </div>
        </div>
      </section>

      <section className="home-band home-cream" aria-labelledby="tools-heading">
        <div className="home-wrap">
          <p className="home-section-label">02 / THE TOOLS</p>
          <h2 id="tools-heading" className="mt-6 text-4xl sm:text-5xl">
            {HOME_TOOLS_H2}
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed">{HOME_TOOLS_INTRO}</p>
          <ul className="mt-10 grid gap-5 lg:grid-cols-3">
            <li className="home-card">
              <h3 className="home-display text-2xl">
                <Link className="home-text-link" href={COMPOUNDING_CLOCK_PATH}>
                  {HOME_CLOCK_CARD_TITLE}
                </Link>
              </h3>
              <p className="mt-3 leading-relaxed">{HOME_CLOCK_CARD_BLURB}</p>
              <p className="mt-4 text-sm">{HOME_CLOCK_CARD_SAMPLE}</p>
              <p className="home-num mt-2 text-3xl text-[#8A6D1F]">
                {defaultClockAmount}
              </p>
              <p className="mt-5">
                <Link
                  className="home-text-link font-semibold"
                  href={COMPOUNDING_CLOCK_PATH}
                >
                  {HOME_CLOCK_CARD_LINK}
                </Link>
              </p>
            </li>
            <li className="home-card">
              <h3 className="home-display text-2xl">
                <Link
                  className="home-text-link"
                  href={SAVINGS_YIELD_CALCULATOR_PATH}
                >
                  {HOME_SAVINGS_CARD_TITLE}
                </Link>
              </h3>
              <p className="mt-3 leading-relaxed">{HOME_SAVINGS_CARD_BLURB}</p>
              <p className="home-num mt-4 text-lg">
                First-year gap at the calculator&apos;s default rates:{" "}
                {formatUsdExact(savingsDefault.annualGap)}
              </p>
              <p className="mt-5">
                <Link
                  className="home-text-link font-semibold"
                  href={SAVINGS_YIELD_CALCULATOR_PATH}
                >
                  {HOME_SAVINGS_CARD_LINK}
                </Link>
              </p>
            </li>
            <li className="home-card">
              <h3 className="home-display text-2xl">
                <Link className="home-text-link" href="/rate-audit">
                  {HOME_LEAK_CARD_TITLE}
                </Link>
              </h3>
              <p className="mt-3 leading-relaxed">{HOME_LEAK_CARD_BLURB}</p>
              <HomeMiniLeakFinder />
            </li>
          </ul>
          <p className="mt-8">
            <Link className="home-text-link font-semibold" href="/tools">
              {HOME_ALL_TOOLS_LINK}
            </Link>
          </p>
        </div>
      </section>

      <section className="home-band home-navy" aria-labelledby="series-heading">
        <div className="home-wrap">
          <p className="home-section-label">03 / THE SERIES</p>
          <h2 id="series-heading" className="mt-6 text-4xl sm:text-5xl">
            {HOME_SERIES_H2}
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-100">
            {HOME_SERIES_INTRO}
          </p>
          <article className="home-card mt-10">
            <p className="home-kicker">{HOME_SERIES_FEATURE.kicker}</p>
            <h3 className="home-display mt-3 text-3xl sm:text-4xl">
              <Link className="home-text-link" href={HOME_SERIES_FEATURE.href}>
                {HOME_SERIES_FEATURE.title}
              </Link>
            </h3>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-100">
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
          <ul className="mt-5 grid gap-5 md:grid-cols-3">
            {HOME_SERIES_TILES.map((tile) => (
              <li key={tile.href} className="home-card">
                <p className="home-kicker">{tile.kicker}</p>
                <h3 className="home-display mt-3 text-2xl">
                  <Link className="home-text-link" href={tile.href}>
                    {tile.title}
                  </Link>
                </h3>
                <p className="mt-3 leading-relaxed text-slate-100">{tile.dek}</p>
                <p className="mt-5">
                  <Link className="home-text-link font-semibold" href={tile.href}>
                    {tile.link}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-band home-cream" aria-labelledby="latest-heading">
        <div className="home-wrap">
          <p className="home-section-label">04 / LATEST</p>
          <h2 id="latest-heading" className="mt-6 text-4xl sm:text-5xl">
            {HOME_LATEST_H2}
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed">
            {HOME_LATEST_INTRO}
          </p>

          {leadVideo ? (
            <article className="home-card mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
              <Link href={`/episodes/${leadVideo.id}`}>
                <HomeEpisodeThumb video={leadVideo} />
              </Link>
              <div>
                <p className="home-kicker">{HOME_LATEST_EPISODE_KICKER}</p>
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
              </div>
            </article>
          ) : (
            <FeedEmpty
              message="Videos from the channel feed will show here."
              href={site.youtubeUrl}
              label="Watch on YouTube"
            />
          )}

          {secondaryVideos.length > 0 ? (
            <ul className="mt-5 grid gap-5 md:grid-cols-3">
              {secondaryVideos.map((video) => (
                <li key={video.id} className="home-card">
                  <Link href={`/episodes/${video.id}`}>
                    <HomeEpisodeThumb video={video} />
                  </Link>
                  <h3 className="home-display mt-4 text-xl">{video.title}</h3>
                  <p className="mt-2 text-sm">
                    <time dateTime={video.publishedAt}>
                      {formatPublishedDate(video.publishedAt)}
                    </time>
                  </p>
                  <p className="mt-4">
                    <Link
                      className="home-text-link font-semibold"
                      href={`/episodes/${video.id}`}
                    >
                      {HOME_VIEW_EPISODE}
                    </Link>
                  </p>
                </li>
              ))}
            </ul>
          ) : null}

          <p className="mt-6">
            <Link className="home-text-link font-semibold" href="/episodes">
              {HOME_ALL_EPISODES}
            </Link>
          </p>

          <div className="mt-12">
            <h3 className="home-display text-2xl">{HOME_FROM_THE_BLOG}</h3>
            {recentPosts.length > 0 ? (
              <ul className="mt-4 divide-y divide-[#e6e0d6] border-y border-[#e6e0d6]">
                {recentPosts.map((post) => (
                  <li key={post.slug} className="py-4">
                    <p className="text-sm">
                      <time dateTime={post.date}>
                        {formatPublishedDate(post.date)}
                      </time>
                    </p>
                    <p className="mt-1 text-lg font-semibold">
                      <Link className="home-text-link" href={`/blog/${post.slug}`}>
                        {post.title}
                      </Link>
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-4">
              <Link className="home-text-link font-semibold" href="/blog">
                {HOME_ALL_ESSAYS}
              </Link>
            </p>
          </div>

          <aside className="mt-12 border-t border-[#e6e0d6] pt-8">
            <p className="home-kicker">{HOME_PODCAST_LABEL}</p>
            <p className="mt-3 text-lg">{HOME_PODCAST_LINE}</p>
            {latestPodcast ? (
              <p className="mt-3">
                <span className="font-semibold">{latestPodcast.title}</span>
                {" · "}
                <time dateTime={latestPodcast.publishedAt}>
                  {formatPublishedDate(latestPodcast.publishedAt)}
                </time>
              </p>
            ) : (
              <FeedEmpty
                message="Podcast episodes from the show feed will show here."
                href={site.spotifyUrl}
                label="Listen on Spotify"
              />
            )}
            <p className="mt-4 flex flex-wrap gap-4">
              <a
                className="home-text-link font-semibold"
                href={site.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {HOME_SPOTIFY_LINK}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <Link className="home-text-link font-semibold" href="/podcast">
                {HOME_ALL_PODCAST}
              </Link>
            </p>
          </aside>
        </div>
      </section>

      <section className="home-band home-navy" aria-labelledby="why-heading">
        <div className="home-wrap grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div>
            <p className="home-section-label">05 / WHY THE DAD LEDGER</p>
            <h2 id="why-heading" className="mt-6 text-4xl sm:text-5xl">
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
            <p className="mt-3 text-sm text-[#B8C0D4]">{HOME_STORY_NOTE}</p>
          </div>
          <aside className="home-card">
            <h3 className="home-display text-3xl">{HOME_CONVERT_HEADING}</h3>
            <p className="mt-4 leading-relaxed text-slate-100">
              {HOME_CONVERT_BODY}
            </p>
            <p className="mt-6">
              <Link className="home-button home-button-brass" href="/rate-audit">
                {HOME_PRIMARY_CTA}
              </Link>
            </p>
            <p className="mt-4 text-sm text-[#B8C0D4]">{HOME_CONVERT_NOTE}</p>
          </aside>
        </div>
      </section>

      <section className="home-band home-cream">
        <div className="home-wrap">
          <section
            className="max-w-2xl border border-[#e6e0d6] bg-white p-5"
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

          <div className="mt-12">
            <FaqSection faqs={homeFaqs} heading={HOME_FAQ_H2} />
          </div>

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
