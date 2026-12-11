import type { EpisodeDetails } from "@/data/episode-details";
import type { YouTubeVideo } from "@/lib/feeds";
import { site } from "@/lib/site";
import { canonicalUrl } from "@/lib/site-url";

const PERSON_CREATOR = {
  "@type": "Person",
  name: site.host,
  url: site.youtubeUrl,
} as const;

const ORG_PUBLISHER = {
  "@type": "Organization",
  name: site.name,
} as const;

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildVideoObjectSchema(
  video: YouTubeVideo,
  details?: EpisodeDetails,
): Record<string, unknown> {
  const pageUrl = canonicalUrl(`/episodes/${video.id}`);
  const description =
    details?.description?.trim() || details?.directAnswer?.trim() || undefined;
  const clips = details?.clips;

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    thumbnailUrl: video.thumbnailUrl,
    ...(video.publishedAt ? { uploadDate: video.publishedAt } : {}),
    contentUrl: video.url,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
    url: pageUrl,
    ...(description ? { description } : {}),
    creator: PERSON_CREATOR,
    publisher: ORG_PUBLISHER,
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
): Record<string, unknown> {
  const pageUrl = canonicalUrl(`/episodes/${video.id}`);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: video.title,
    ...(video.publishedAt
      ? {
          datePublished: video.publishedAt,
          dateModified: video.publishedAt,
        }
      : {}),
    ...(video.thumbnailUrl ? { image: video.thumbnailUrl } : {}),
    author: PERSON_CREATOR,
    publisher: ORG_PUBLISHER,
    mainEntityOfPage: pageUrl,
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
