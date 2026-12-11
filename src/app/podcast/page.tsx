import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { PodcastList } from "@/components/podcast-list";
import { getPodcastEpisodes } from "@/lib/feeds";
import { pageMeta } from "@/lib/metadata";
import { site } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "Podcast",
  description:
    "Latest episodes of The Dad Ledger podcast. Listen on this page or on Spotify.",
  path: "/podcast",
});

export default async function PodcastPage() {
  const episodes = await getPodcastEpisodes();

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <PageIntro
          kicker="Listen"
          title="Podcast"
          lede="Latest episodes from the show feed. Press play to listen here, or open the show on Spotify."
        />
        <a
          className="button button-primary"
          href={site.spotifyUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Listen on Spotify
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      {episodes.length > 0 ? (
        <div className="mt-12">
          <PodcastList episodes={episodes} />
        </div>
      ) : (
        <p className="mt-10 max-w-xl text-ink-soft">
          The podcast feed did not load. The show is on{" "}
          <a
            className="text-link font-semibold"
            href={site.spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Spotify
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          .
        </p>
      )}
    </div>
  );
}
