import type { Metadata } from "next";
import Link from "next/link";
import { AeoSummary } from "@/components/aeo-summary";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { PageIntro } from "@/components/page-intro";
import { VideoCard } from "@/components/video-card";
import { episodesFaqs } from "@/data/page-faqs";
import { getAllYouTubeVideos } from "@/lib/video-archive";
import { pageMeta } from "@/lib/metadata";
import { breadcrumbSchema, faqPageSchema, webPageSchema } from "@/lib/schema";
import { site } from "@/lib/site";

export const revalidate = 3600;

const EPISODES_TITLE = "Dad Ledger Episodes on Money, Markets, and Family Life";
const EPISODES_DESCRIPTION =
  "Watch The Dad Ledger episodes on household money, markets, and family decisions. Each film has its own page on this site and a YouTube link.";

export const metadata: Metadata = pageMeta({
  title: EPISODES_TITLE,
  description: EPISODES_DESCRIPTION,
  path: "/episodes",
  absoluteTitle: true,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Episodes", path: "/episodes" },
];

export default async function EpisodesPage() {
  const videos = await getAllYouTubeVideos();
  const episodes = videos.filter((video) => !video.isShort);
  const shorts = videos.filter((video) => video.isShort);

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <JsonLd
        data={webPageSchema({
          name: EPISODES_TITLE,
          description: EPISODES_DESCRIPTION,
          path: "/episodes",
          type: "CollectionPage",
        })}
      />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqPageSchema(episodesFaqs)} />

      <Breadcrumbs items={crumbs} />
      <div className="mt-6">
        <PageIntro
          kicker="YouTube"
          title="Episodes"
          lede="Every upload in the public channel catalog, newest first. Each card opens the episode page on this site."
        />
      </div>
      <AeoSummary
        answer="The Dad Ledger episode library lists the public YouTube films and Shorts from @TheDadLedger. Open a card to read the episode page on this site, watch the film, and follow related essays when a companion post exists. The videos are educational and are not personal financial advice."
        takeaways={[
          "Long-form episodes sit above Shorts.",
          "Each card links to a dedicated episode page.",
          "Recent episodes include a direct answer and sources when those notes are in the archive.",
        ]}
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
      <p className="mt-10 text-sm">
        <Link className="text-link font-semibold" href="/rate-audit">
          Free Rate and Bill Audit
        </Link>
        {" · "}
        <Link className="text-link font-semibold" href="/blog">
          Read the essays
        </Link>
      </p>
      <FaqSection faqs={episodesFaqs} />
    </div>
  );
}
