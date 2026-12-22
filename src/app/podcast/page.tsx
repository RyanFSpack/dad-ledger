import type { Metadata } from "next";
import Link from "next/link";
import { AeoSummary } from "@/components/aeo-summary";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { PageIntro } from "@/components/page-intro";
import { PodcastList } from "@/components/podcast-list";
import { podcastFaqs } from "@/data/page-faqs";
import { getPodcastEpisodes } from "@/lib/feeds";
import { pageMeta } from "@/lib/metadata";
import { breadcrumbSchema, faqPageSchema, webPageSchema } from "@/lib/schema";
import { site } from "@/lib/site";

export const revalidate = 3600;

const PODCAST_TITLE = "The Dad Ledger Podcast: Household Money Conversations";
const PODCAST_DESCRIPTION =
  "Listen to The Dad Ledger podcast with Ryan Fields-Spack. Play recent episodes here or open the show on Spotify. Educational household money conversations.";

export const metadata: Metadata = pageMeta({
  title: PODCAST_TITLE,
  description: PODCAST_DESCRIPTION,
  path: "/podcast",
  absoluteTitle: true,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Podcast", path: "/podcast" },
];

export default async function PodcastPage() {
  const episodes = await getPodcastEpisodes();

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <JsonLd
        data={webPageSchema({
          name: PODCAST_TITLE,
          description: PODCAST_DESCRIPTION,
          path: "/podcast",
          type: "CollectionPage",
        })}
      />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqPageSchema(podcastFaqs)} />

      <Breadcrumbs items={crumbs} />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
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
      <AeoSummary
        answer="The Dad Ledger podcast is the longer conversation from the same show as the YouTube channel. Ryan Fields-Spack hosts. Play recent episodes on this page or open the show on Spotify. The conversations are educational and are not personal financial, tax, or legal advice."
        takeaways={[
          "Press play on this page to hear the episode audio.",
          "Spotify hosts the full show listing.",
          "Related films live on the Episodes page.",
        ]}
      />
      {episodes.length > 0 ? (
        <div className="mt-12">
          <h2 className="sr-only">Latest podcast episodes</h2>
          <PodcastList episodes={episodes} headingLevel={3} />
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
      <p className="mt-10 text-sm">
        <Link className="text-link font-semibold" href="/episodes">
          Watch the films
        </Link>
        {" · "}
        <Link className="text-link font-semibold" href="/rate-audit">
          Free Rate and Bill Audit
        </Link>
      </p>
      <FaqSection faqs={podcastFaqs} />
    </div>
  );
}
