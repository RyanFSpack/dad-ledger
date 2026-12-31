import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { AnimatedNumber } from "@/components/animated-number";
import { HomeEpisodeThumb } from "@/components/home-episode-thumb";
import { JsonLd } from "@/components/json-ld";
import { ScrollReveal } from "@/components/scroll-reveal";
import { companionPostByVideoId } from "@/data/companions";
import {
  HOME_ALL_PODCAST,
  HOME_AUDIT_CARD_TITLE,
  HOME_AUDIT_FOOTER_LINK,
  HOME_CLOCK_CALLOUT_LINK,
  HOME_CLOCK_CARD_CAPTION,
  HOME_CLOCK_CARD_TITLE,
  HOME_COMPANION_ESSAY,
  HOME_DISCLOSURE,
  HOME_DOORS,
  HOME_ENTITY_SUMMARY,
  HOME_FAQ_H2,
  HOME_FIND_H2,
  HOME_FROM_THE_BLOG,
  HOME_GUIDE_CARDS,
  HOME_GUIDES_H2,
  HOME_H1,
  HOME_HERO_SUBHEAD,
  HOME_IN_SHORT_ANSWER,
  HOME_IN_SHORT_LABEL,
  HOME_IN_SHORT_TAKEAWAYS,
  HOME_KICKER,
  HOME_LATEST_EPISODE_BADGE,
  HOME_LATEST_H2,
  HOME_MEET_H2,
  HOME_MORE_ABOUT_RYAN,
  HOME_PODCAST_LISTEN,
  HOME_PODCAST_STRIP_PREFIX,
  HOME_PRIMARY_CTA,
  HOME_SAVINGS_CARD_TITLE,
  HOME_SECONDARY_CTA,
  HOME_SERIES_FEATURE,
  HOME_START_HERE_LABEL,
  HOME_START_HERE_LINKS,
  HOME_TITLE,
  HOME_WATCH_EPISODE,
  HOME_WHY_STORY,
} from "@/data/homepage-copy";
import {
  CYBERCAB_FLEET_PATH,
  FLEET_HOME_CARD_LINK,
  FLEET_HOME_CARD_TITLE,
} from "@/data/cybercab-fleet";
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
  const defaultSnapshot = snapshotClock(defaultClockInputs());
  const leadVideo = videos[0];
  const nextVideos = leadVideo ? videos.slice(1, 4) : videos.slice(0, 3);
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

      <section
        className="home-hero home-navy"
        aria-labelledby="home-hero-heading"
      >
        <div className="home-wrap">
          <div>
            <p className="home-kicker">{HOME_KICKER}</p>
            <h1 id="home-hero-heading" className="mt-4">
              {HOME_H1}
            </h1>
            <p className="home-hero-beat">{HOME_HERO_SUBHEAD}</p>
            <div className="home-hero-actions">
              <Link className="home-button home-button-brass" href="/episodes">
                {HOME_PRIMARY_CTA}
              </Link>
              <Link className="home-button home-button-outline" href="/tools">
                {HOME_SECONDARY_CTA}
              </Link>
            </div>
          </div>
          <div>
            {leadVideo ? (
              <article className="home-card home-feature-episode">
                <Link href={`/episodes/${leadVideo.id}`}>
                  <HomeEpisodeThumb video={leadVideo} priority />
                </Link>
                <p className="home-kicker mt-5">{HOME_LATEST_EPISODE_BADGE}</p>
                <h2 className="home-display mt-3 text-2xl sm:text-3xl">
                  {leadVideo.title}
                </h2>
                <p className="mt-3 text-sm text-[#B8C0D4]">
                  <time dateTime={leadVideo.publishedAt}>
                    {formatPublishedDate(leadVideo.publishedAt)}
                  </time>
                </p>
                <p className="mt-5 flex flex-wrap gap-4">
                  <Link
                    className="home-text-link font-semibold"
                    href={`/episodes/${leadVideo.id}`}
                  >
                    {HOME_WATCH_EPISODE}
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
            ) : (
              <FeedEmpty
                message="Videos from the channel feed will show here."
                href={site.youtubeUrl}
                label="Watch on YouTube"
              />
            )}
          </div>
        </div>
      </section>

      <section className="home-start-here home-cream" aria-labelledby="start-here-heading">
        <div className="home-wrap">
          <p id="start-here-heading" className="home-kicker">
            {HOME_START_HERE_LABEL}
          </p>
          <ul className="home-start-here-links">
            {HOME_START_HERE_LINKS.map((item) => (
              <li key={item.href}>
                <Link className="home-text-link font-semibold" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-band home-cream" aria-labelledby="find-heading">
        <div className="home-wrap">
          <ScrollReveal>
            <h2 id="find-heading" className="text-4xl sm:text-5xl">
              {HOME_FIND_H2}
            </h2>
          </ScrollReveal>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {HOME_DOORS.map((door, index) => (
              <li key={door.href}>
                <ScrollReveal delayMs={40 + index * 50}>
                  <article className="home-card h-full">
                    <h3 className="home-display text-2xl">
                      <Link className="home-text-link" href={door.href}>
                        {door.title}
                      </Link>
                    </h3>
                    <p className="mt-3">{door.dek}</p>
                    {door.title === "Run the Numbers" ? (
                      <ul className="home-tool-links mt-4">
                        <li>
                          <Link
                            className="home-text-link"
                            href={COMPOUNDING_CLOCK_PATH}
                          >
                            {HOME_CLOCK_CARD_TITLE}
                          </Link>
                        </li>
                        <li>
                          <Link
                            className="home-text-link"
                            href={CYBERCAB_FLEET_PATH}
                          >
                            {FLEET_HOME_CARD_TITLE}
                          </Link>
                        </li>
                        <li>
                          <Link
                            className="home-text-link"
                            href={SAVINGS_YIELD_CALCULATOR_PATH}
                          >
                            {HOME_SAVINGS_CARD_TITLE}
                          </Link>
                        </li>
                        <li>
                          <Link className="home-text-link" href="/rate-audit">
                            {HOME_AUDIT_CARD_TITLE}
                          </Link>
                        </li>
                      </ul>
                    ) : null}
                  </article>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-band home-navy" aria-labelledby="guides-heading">
        <div className="home-wrap">
          <ScrollReveal>
            <h2 id="guides-heading" className="text-4xl sm:text-5xl">
              {HOME_GUIDES_H2}
            </h2>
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
          <ul className="mt-5 grid gap-5 md:grid-cols-3">
            {HOME_GUIDE_CARDS.map((card, index) => (
              <li key={card.href}>
                <ScrollReveal delayMs={80 + index * 50}>
                  <article className="home-card h-full">
                    <p className="home-kicker">{card.kicker}</p>
                    <h3 className="home-display mt-3 text-2xl">
                      <Link className="home-text-link" href={card.href}>
                        {card.title}
                      </Link>
                    </h3>
                    <p className="mt-3 text-slate-100">{card.dek}</p>
                    {card.kicker === "Cybercab Fleet Math" ? (
                      <p className="mt-4">
                        <Link
                          className="home-text-link font-semibold"
                          href={CYBERCAB_FLEET_PATH}
                        >
                          {FLEET_HOME_CARD_LINK}
                        </Link>
                      </p>
                    ) : null}
                  </article>
                </ScrollReveal>
              </li>
            ))}
          </ul>
          <ScrollReveal delayMs={120}>
            <article className="home-card home-clock-callout mt-5">
              <div>
                <h3 className="home-display text-2xl sm:text-3xl">
                  <Link
                    className="home-text-link"
                    href={COMPOUNDING_CLOCK_PATH}
                  >
                    {HOME_CLOCK_CARD_TITLE}
                  </Link>
                </h3>
                <p className="mt-3 text-sm text-[#B8C0D4]">
                  {HOME_CLOCK_CARD_CAPTION}
                </p>
                <p className="mt-5">
                  <Link
                    className="home-text-link font-semibold"
                    href={COMPOUNDING_CLOCK_PATH}
                  >
                    {HOME_CLOCK_CALLOUT_LINK}
                  </Link>
                </p>
              </div>
              <AnimatedNumber
                className="home-giant home-giant-navy"
                value={defaultSnapshot.at65.balance}
              />
            </article>
          </ScrollReveal>
          <ScrollReveal delayMs={140}>
            <article className="home-card home-clock-callout mt-5">
              <div>
                <h3 className="home-display text-2xl sm:text-3xl">
                  <Link className="home-text-link" href={CYBERCAB_FLEET_PATH}>
                    {FLEET_HOME_CARD_TITLE}
                  </Link>
                </h3>
                <p className="mt-5">
                  <Link
                    className="home-text-link font-semibold"
                    href={CYBERCAB_FLEET_PATH}
                  >
                    {FLEET_HOME_CARD_LINK}
                  </Link>
                </p>
              </div>
            </article>
          </ScrollReveal>
        </div>
      </section>

      <section className="home-band home-cream" aria-labelledby="latest-heading">
        <div className="home-wrap">
          <ScrollReveal>
            <h2 id="latest-heading" className="text-4xl sm:text-5xl">
              {HOME_LATEST_H2}
            </h2>
          </ScrollReveal>
          <div className="home-latest-grid mt-10">
            <ScrollReveal delayMs={40}>
              {nextVideos.length > 0 ? (
                <ul className="home-text-stack">
                  {nextVideos.map((video) => (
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
              ) : (
                <FeedEmpty
                  message="Videos from the channel feed will show here."
                  href={site.youtubeUrl}
                  label="Watch on YouTube"
                />
              )}
            </ScrollReveal>
            <ScrollReveal delayMs={80}>
              <p className="home-kicker">{HOME_FROM_THE_BLOG}</p>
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
            </ScrollReveal>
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

      <section className="home-band home-navy" aria-labelledby="meet-heading">
        <div className="home-wrap">
          <ScrollReveal>
            <h2 id="meet-heading" className="text-4xl sm:text-5xl">
              {HOME_MEET_H2}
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
            Try the{" "}
            <Link className="home-text-link font-semibold" href="/rate-audit">
              {HOME_AUDIT_FOOTER_LINK}
            </Link>
            . {HOME_DISCLOSURE}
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
    <div className="border border-dashed border-[#d6d1c7] bg-white px-6 py-10">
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
