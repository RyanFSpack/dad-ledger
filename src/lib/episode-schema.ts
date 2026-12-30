import type { EpisodeDetails } from "@/data/episode-details";
import type { YouTubeVideo } from "@/lib/feeds";
import { iso8601Duration, organizationId, personId } from "@/lib/schema";
import { site } from "@/lib/site";
import { canonicalUrl } from "@/lib/site-url";
import { excerpt } from "@/lib/text";
import type { ArchivedYouTubeVideo } from "@/lib/video-archive";

export { serializeJsonLd } from "@/lib/schema";

const VIDEO_OBJECT_DESCRIPTION_MAX = 500;

export function titleBasedEpisodeDescription(title: string): string {
  return `${title}. A Dad Ledger episode hosted by ${site.host}. Educational only, not financial advice.`;
}

export function videoObjectDescription(
  video: YouTubeVideo | ArchivedYouTubeVideo,
  details?: EpisodeDetails,
): string {
  const archiveDescription =
    "description" in video ? video.description?.trim() : undefined;
  if (archiveDescription) {
    return excerpt(archiveDescription, VIDEO_OBJECT_DESCRIPTION_MAX);
  }

  const detailsDescription =
    details?.description?.trim() || details?.directAnswer?.trim();
  if (detailsDescription) {
    return detailsDescription;
  }

  return titleBasedEpisodeDescription(video.title);
}

export function buildVideoObjectSchema(
  video: YouTubeVideo | ArchivedYouTubeVideo,
  details?: EpisodeDetails,
): Record<string, unknown> {
  const pageUrl = canonicalUrl(`/episodes/${video.id}`);
  const description = videoObjectDescription(video, details);
  const clips = details?.clips;
  const durationSeconds =
    "durationSeconds" in video ? video.durationSeconds : undefined;
  const duration =
    typeof durationSeconds === "number"
      ? iso8601Duration(durationSeconds)
      : undefined;

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    thumbnailUrl: video.thumbnailUrl,
    ...(video.publishedAt ? { uploadDate: video.publishedAt } : {}),
    ...(duration ? { duration } : {}),
    contentUrl: video.url,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
    url: pageUrl,
    ...(description ? { description } : {}),
    creator: { "@id": personId },
    publisher: { "@id": organizationId },
  };

  if (clips && clips.length > 0) {
    const separator = video.url.includes("?") ? "&" : "?";
    schema.hasPart = clips.map((clip) => ({
      "@type": "Clip",
      name: clip.name,
      startOffset: clip.startSeconds,
      ...(clip.endSeconds !== undefined ? { endOffset: clip.endSeconds } : {}),
      url: `${video.url}${separator}t=${clip.startSeconds}`,
    }));
  }

  return schema;
}

export function buildArticleSchema(
  video: YouTubeVideo,
  description?: string,
): Record<string, unknown> {
  const pageUrl = canonicalUrl(`/episodes/${video.id}`);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: video.title,
    ...(description ? { description } : {}),
    ...(video.publishedAt
      ? {
          datePublished: video.publishedAt,
          dateModified: video.publishedAt,
        }
      : {}),
    ...(video.thumbnailUrl ? { image: video.thumbnailUrl } : {}),
    author: { "@id": personId },
    publisher: { "@id": organizationId },
    mainEntityOfPage: pageUrl,
    url: pageUrl,
  };
}

export function buildBreadcrumbSchema(
  video: YouTubeVideo,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: canonicalUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Episodes",
        item: canonicalUrl("/episodes"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: video.title,
        item: canonicalUrl(`/episodes/${video.id}`),
      },
    ],
  };
}
