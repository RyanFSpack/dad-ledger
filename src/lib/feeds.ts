import { XMLParser } from "fast-xml-parser";
import { site } from "@/lib/site";
import { excerpt } from "@/lib/text";

const FEED_REVALIDATE_SECONDS = 3600;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  removeNSPrefix: true,
  trimValues: true,
});

export type YouTubeVideo = {
  id: string;
  title: string;
  url: string;
  publishedAt: string;
  thumbnailUrl: string;
};

export type PodcastEpisode = {
  id: string;
  title: string;
  publishedAt: string;
  duration: string;
  excerpt: string;
  audioUrl: string;
};

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (value == null) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

function text(value: unknown): string {
  if (typeof value === "string") {
    return value.trim();
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (value && typeof value === "object" && "#text" in value) {
    return text((value as { "#text": unknown })["#text"]);
  }
  return "";
}

function attr(value: unknown, name: string): string {
  if (!value || typeof value !== "object") {
    return "";
  }
  const record = value as Record<string, unknown>;
  return text(record[`@_${name}`]);
}

function byNewest<T extends { publishedAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
  );
}

async function fetchXml(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        accept: "application/atom+xml, application/rss+xml, application/xml, text/xml",
      },
      next: { revalidate: FEED_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      return null;
    }
    return await response.text();
  } catch {
    return null;
  }
}

function youtubeUrl(id: string, href: string): string {
  if (href.startsWith("https://www.youtube.com/")) {
    return href;
  }
  return `https://www.youtube.com/watch?v=${id}`;
}

export async function getYouTubeVideos(): Promise<YouTubeVideo[]> {
  const xml = await fetchXml(site.youtubeFeedUrl);
  if (!xml) {
    return [];
  }

  const doc = parser.parse(xml) as {
    feed?: { entry?: unknown };
  };
  const videos: YouTubeVideo[] = [];

  for (const entry of asArray(doc.feed?.entry)) {
    const record = entry as Record<string, unknown>;
    const id = text(record.videoId);
    const title = text(record.title);
    if (!id || !title) {
      continue;
    }

    const link = asArray(record.link).find((item) => attr(item, "rel") !== "self");
    videos.push({
      id,
      title,
      url: youtubeUrl(id, attr(link, "href")),
      publishedAt: text(record.published),
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    });
  }

  return byNewest(videos);
}

export async function getPodcastEpisodes(): Promise<PodcastEpisode[]> {
  const xml = await fetchXml(site.podcastFeedUrl);
  if (!xml) {
    return [];
  }

  const doc = parser.parse(xml) as {
    rss?: { channel?: { item?: unknown } };
  };
  const episodes: PodcastEpisode[] = [];

  for (const item of asArray(doc.rss?.channel?.item)) {
    const record = item as Record<string, unknown>;
    const title = text(record.title);
    const id = text(record.guid) || text(record.link) || title;
    if (!title || !id) {
      continue;
    }

    episodes.push({
      id,
      title,
      publishedAt: text(record.pubDate),
      duration: text(record.duration),
      excerpt: excerpt(text(record.summary) || text(record.description)),
      audioUrl: attr(record.enclosure, "url"),
    });
  }

  return byNewest(episodes);
}
