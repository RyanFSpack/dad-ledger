import { cache } from "react";
import archiveData from "@/data/youtube-archive.json";
import { getYouTubeVideos, type YouTubeVideo } from "@/lib/feeds";

export type ArchiveCatalogEntry = {
  id: string;
  title: string;
  published_at: string;
  duration_seconds: number;
  is_short: boolean;
};

export type ArchivedYouTubeVideo = YouTubeVideo & {
  isShort: boolean;
  durationSeconds?: number;
};

export const youtubeArchive: ArchiveCatalogEntry[] = archiveData;

export function isShortTitle(title: string): boolean {
  return /#short/i.test(title);
}

function archiveEntryToVideo(entry: ArchiveCatalogEntry): ArchivedYouTubeVideo {
  return {
    id: entry.id,
    title: entry.title,
    url: `https://www.youtube.com/watch?v=${entry.id}`,
    publishedAt: entry.published_at,
    thumbnailUrl: `https://i.ytimg.com/vi/${entry.id}/hqdefault.jpg`,
    isShort: entry.is_short,
    durationSeconds: entry.duration_seconds,
  };
}

export function mergeYouTubeArchive(
  archive: ArchiveCatalogEntry[],
  rssVideos: YouTubeVideo[],
): ArchivedYouTubeVideo[] {
  const byId = new Map<string, ArchivedYouTubeVideo>();

  for (const entry of archive) {
    byId.set(entry.id, archiveEntryToVideo(entry));
  }

  for (const rss of rssVideos) {
    const existing = byId.get(rss.id);
    if (existing) {
      byId.set(rss.id, {
        ...existing,
        title: rss.title || existing.title,
        publishedAt: rss.publishedAt || existing.publishedAt,
        url: rss.url || existing.url,
        thumbnailUrl: rss.thumbnailUrl || existing.thumbnailUrl,
        durationSeconds: existing.durationSeconds,
      });
    } else {
      byId.set(rss.id, {
        ...rss,
        isShort: isShortTitle(rss.title),
      });
    }
  }

  return [...byId.values()].sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
  );
}

export const getAllYouTubeVideos = cache(
  async (): Promise<ArchivedYouTubeVideo[]> => {
    let rssVideos: YouTubeVideo[] = [];
    try {
      rssVideos = await getYouTubeVideos();
    } catch {
      rssVideos = [];
    }

    return mergeYouTubeArchive(youtubeArchive, rssVideos);
  },
);
