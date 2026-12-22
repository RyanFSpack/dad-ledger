import type { Metadata } from "next";
import Link from "next/link";
import { PodcastList } from "@/components/podcast-list";
import { SignupForm } from "@/components/signup-form";
import { VideoCard } from "@/components/video-card";
import { getPodcastEpisodes, getYouTubeVideos } from "@/lib/feeds";
import { canonicalUrl } from "@/lib/site-url";
import { site } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    absolute: `${site.name} — ${site.tagline}`,
  },
  description: site.description,
  alternates: {
    canonical: canonicalUrl("/"),
  },
  openGraph: {
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    url: canonicalUrl("/"),
  },
};

export default async function HomePage() {
  const [videos, episodes] = await Promise.all([
    getYouTubeVideos(),
    getPodcastEpisodes(),
  ]);
  const latestVideos = videos.slice(0, 6);
  const latestEpisodes = episodes.slice(0, 3);

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
        <p className="kicker">{site.motto}</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
          {site.name}
        </h1>
        <p className="mt-4 max-w-2xl text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {site.tagline}
        </p>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
          Plain-language money for fathers. Faith, family, and the household,
          from the YouTube channel and the podcast hosted by {site.host}.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            className="button button-primary"
            href={site.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Watch on YouTube
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <Link className="button button-secondary" href="/episodes">
            Latest episodes
          </Link>
          <Link
            className="button button-secondary"
            href="/tools/savings-yield-gap-calculator"
          >
            Savings yield gap
          </Link>
        </div>
      </section>

      <section className="border-t border-line" aria-labelledby="videos-heading">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              id="videos-heading"
              className="text-3xl font-semibold tracking-tight"
            >
              Latest on YouTube
            </h2>
            <Link className="text-link text-sm font-semibold" href="/episodes">
              All in the feed
            </Link>
          </div>
          {latestVideos.length > 0 ? (
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {latestVideos.map((video) => (
                <li key={video.id}>
                  <VideoCard video={video} />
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
        </div>
      </section>

      <section className="border-t border-line" aria-labelledby="podcast-heading">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                id="podcast-heading"
                className="text-3xl font-semibold tracking-tight"
              >
                Podcast
              </h2>
              <p className="mt-3 max-w-xl text-ink-soft">
                Longer conversations from the same show. Listen here, or open
                the show on Spotify.
              </p>
            </div>
            <a
              className="button button-secondary"
              href={site.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Listen on Spotify
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          {latestEpisodes.length > 0 ? (
            <div className="mt-8">
              <PodcastList episodes={latestEpisodes} />
              <p className="mt-6">
                <Link className="text-link text-sm font-semibold" href="/podcast">
                  All podcast episodes
                </Link>
              </p>
            </div>
          ) : (
            <FeedEmpty
              message="Podcast episodes from the show feed will show here."
              href={site.spotifyUrl}
              label="Listen on Spotify"
            />
          )}
        </div>
      </section>

      <section className="border-t border-line" aria-labelledby="signup-heading">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <SignupForm />
        </div>
      </section>

      <section className="border-t border-line" aria-labelledby="kit-heading">
        <div className="mx-auto max-w-6xl px-5 py-10">
          <h2 id="kit-heading" className="text-sm font-semibold text-ink">
            Dad Kit Check
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
            Household gear and checklists live at{" "}
            <a
              className="text-link font-semibold"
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
    </>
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
    <div className="mt-8 rounded-2xl border border-dashed border-line bg-white px-6 py-10">
      <p className="max-w-xl text-ink-soft">{message}</p>
      <p className="mt-5">
        <a
          className="text-link text-sm font-semibold"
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
