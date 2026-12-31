import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { LiteYouTube } from "@/components/lite-youtube";
import { CYBERCAB_FLEET_PATH } from "@/data/cybercab-fleet";
import { episodeDetails } from "@/data/episode-details";
import { episodeFaqs } from "@/data/page-faqs";
import {
  isSpacexRelatedEpisode,
  SPACEX_TRUMP_ACCOUNTS_PATH,
} from "@/data/spacex-trump-accounts";
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildVideoObjectSchema,
} from "@/lib/episode-schema";
import { getPosts } from "@/lib/blog";
import { relatedLinksForEpisode } from "@/lib/episode-related";
import { getAllYouTubeVideos } from "@/lib/video-archive";
import { formatPublishedDate } from "@/lib/format";
import { pageMeta } from "@/lib/metadata";
import { faqPageSchema } from "@/lib/schema";
import { site } from "@/lib/site";

export const revalidate = 3600;

export async function generateStaticParams() {
  const videos = await getAllYouTubeVideos();
  return videos.map((video) => ({ slug: video.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const videos = await getAllYouTubeVideos();
  const video = videos.find((item) => item.id === slug);
  if (!video) {
    return { title: "Not found" };
  }

  const details = episodeDetails[video.id];
  const description =
    details?.description?.trim() ||
    details?.directAnswer?.trim() ||
    `${video.title}. A Dad Ledger episode hosted by ${site.host}. Educational only, not financial advice.`;

  return pageMeta({
    title: video.title,
    description,
    path: `/episodes/${video.id}`,
    type: "article",
    publishedTime: video.publishedAt || undefined,
  });
}

function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export default async function EpisodePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const videos = await getAllYouTubeVideos();
  const video = videos.find((item) => item.id === slug);
  if (!video) {
    notFound();
  }

  const details = episodeDetails[video.id];
  const directAnswer = details?.directAnswer?.trim();
  const keyNumbers = details?.keyNumbers?.length ? details.keyNumbers : undefined;
  const asOf = details?.asOf?.trim();
  const sources = details?.sources?.length ? details.sources : undefined;
  const transcriptParagraphs = details?.transcript?.trim()
    ? details.transcript
        .trim()
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
    : undefined;
  const faqs = episodeFaqs[video.id] ?? [];
  const related = relatedLinksForEpisode(video, videos, getPosts());
  const fallbackAnswer = video.publishedAt
    ? `${video.title} is a Dad Ledger episode hosted by ${site.host}, published ${formatPublishedDate(video.publishedAt)}. Watch the film on this page or on YouTube. The episode is educational and is not personal financial, tax, or legal advice.`
    : `${video.title} is a Dad Ledger episode hosted by ${site.host}. Watch the film on this page or on YouTube. The episode is educational and is not personal financial, tax, or legal advice.`;

  const videoSchema = buildVideoObjectSchema(video, details);
  const articleSchema = buildArticleSchema(
    video,
    details?.description?.trim() || details?.directAnswer?.trim(),
  );
  const breadcrumbSchema = buildBreadcrumbSchema(video);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Episodes", path: "/episodes" },
    { name: video.title, path: `/episodes/${video.id}` },
  ];

  return (
    <article className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
      <JsonLd data={videoSchema} />
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />
      {faqs.length > 0 ? <JsonLd data={faqPageSchema(faqs)} /> : null}

      <Breadcrumbs items={crumbs} />
      <header className="mt-6 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
          {video.title}
        </h1>
        {video.publishedAt ? (
          <p className="mt-4 text-ink-soft">
            <time dateTime={video.publishedAt}>
              {formatPublishedDate(video.publishedAt)}
            </time>
          </p>
        ) : null}
      </header>

      <section className="mt-8">
        <LiteYouTube
          id={video.id}
          title={video.title}
          thumbnailUrl={video.thumbnailUrl}
        />
        <p className="mt-3 text-sm">
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link font-semibold text-accent"
          >
            Watch on YouTube
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </section>

      {video.id === "e9bYNmHOjzQ" ? (
        <p className="mt-6 text-sm">
          <Link className="text-link font-semibold" href={CYBERCAB_FLEET_PATH}>
            Try these numbers with your own fleet →
          </Link>
        </p>
      ) : null}

      {isSpacexRelatedEpisode(video.id) ? (
        <aside className="note mt-10 rounded-r-xl">
          <p className="kicker">Parent guide</p>
          <p className="mt-2 text-base leading-relaxed">
            For the dates, claiming steps, and what to check in the app, read{" "}
            <Link className="text-link font-semibold" href={SPACEX_TRUMP_ACCOUNTS_PATH}>
              SpaceX Shares in Trump Accounts: Dates &amp; What Parents Need to
              Know
            </Link>
            .
          </p>
        </aside>
      ) : null}

      <section className="note mt-10 rounded-r-xl border border-l-[3px] border-line border-l-accent">
        <h2 className="kicker">Direct answer</h2>
        <p className="mt-2 text-base leading-relaxed text-ink">
          {directAnswer || fallbackAnswer}
        </p>
      </section>

      {keyNumbers ? (
        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">Key numbers</h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Key numbers</caption>
              <thead>
                <tr className="border-b border-line bg-paper">
                  <th scope="col" className="px-4 py-3 font-semibold text-ink">
                    Item
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold text-ink">
                    Value
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold text-ink">
                    Note
                  </th>
                </tr>
              </thead>
              <tbody>
                {keyNumbers.map((row, index) => (
                  <tr
                    key={`${row.label}-${index}`}
                    className="border-b border-line last:border-b-0"
                  >
                    <th scope="row" className="px-4 py-3 font-medium text-ink">
                      {row.label}
                    </th>
                    <td className="px-4 py-3 text-ink">{row.value}</td>
                    <td className="px-4 py-3 text-ink-soft">
                      {row.note ?? ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {asOf ? (
            <p className="mt-2 text-xs text-ink-soft">
              As of {formatPublishedDate(asOf)}
            </p>
          ) : null}
        </section>
      ) : null}

      {sources ? (
        <section className="mt-10 rounded-2xl border border-line bg-white p-6">
          <h2 className="text-xl font-semibold tracking-tight">
            Primary sources
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {sources.map((source, index) => {
              const external = isExternalUrl(source.url);
              return (
                <li key={`${source.url}-${index}`}>
                  <a
                    href={source.url}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    className="text-link font-medium text-accent"
                  >
                    {source.label}
                    {external ? (
                      <span className="sr-only"> (opens in a new tab)</span>
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {transcriptParagraphs && transcriptParagraphs.length > 0 ? (
        <section className="mt-10">
          <details className="rounded-2xl border border-line bg-white p-6">
            <summary className="cursor-pointer text-lg font-semibold tracking-tight text-ink">
              Transcript
            </summary>
            <div className="prose mt-4 space-y-4 text-base leading-relaxed text-ink">
              {transcriptParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </details>
        </section>
      ) : null}

      {faqs.length > 0 ? <FaqSection faqs={faqs} /> : null}

      {related.length > 0 ? (
        <aside className="mt-12 rounded-2xl border border-line bg-white p-6">
          <h2 className="text-xl font-semibold tracking-tight">Related</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {related.map((item) => (
              <li key={item.href}>
                <Link className="text-link font-semibold" href={item.href}>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </article>
  );
}
