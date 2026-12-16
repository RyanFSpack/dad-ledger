import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { VideoCard } from "@/components/video-card";
import { getAllYouTubeVideos } from "@/lib/video-archive";
import { pageMeta } from "@/lib/metadata";
import { site } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "Episodes",
  description:
    "The latest uploads from The Dad Ledger on YouTube. Each film opens on YouTube.",
  path: "/episodes",
});

export default async function EpisodesPage() {
  const videos = await getAllYouTubeVideos();
  const episodes = videos.filter((video) => !video.isShort);
  const shorts = videos.filter((video) => video.isShort);

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <PageIntro
        kicker="YouTube"
        title="Episodes"
        lede="Every upload in the public channel feed, newest first. Each card opens the film on YouTube."
      />
      {videos.length > 0 ? (
        <>
          {episodes.length > 0 ? (
            <section className="mt-12" aria-labelledby="episodes-heading">
              <h2
                id="episodes-heading"
                className="text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Episodes
              </h2>
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {episodes.map((video) => (
                  <li key={video.id}>
                    <VideoCard video={video} linkToEpisodePage />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {shorts.length > 0 ? (
            <section
              id="shorts"
              className="mt-14 border-t border-line pt-12"
              aria-labelledby="shorts-heading"
            >
              <h2
                id="shorts-heading"
                className="text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Shorts
              </h2>
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {shorts.map((video) => (
                  <li key={video.id}>
                    <VideoCard video={video} linkToEpisodePage />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : (
        <p className="mt-10 max-w-xl text-ink-soft">
          The channel feed did not load. The films are on{" "}
          <a
            className="text-link font-semibold"
            href={site.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            YouTube
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          .
        </p>
      )}
    </div>
  );
}
