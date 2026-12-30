import { companionPostByVideoId } from "@/data/companions";
import { SPACEX_RELATED_EPISODE_IDS } from "@/data/spacex-trump-accounts";
import type { BlogPost } from "@/lib/blog";
import type { ArchivedYouTubeVideo } from "@/lib/video-archive";

export type RelatedLink = {
  href: string;
  title: string;
};

const RELATED_LIMIT = 3;

function publishedTime(value: string): number {
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

export function relatedLinksForEpisode(
  video: ArchivedYouTubeVideo,
  videos: ArchivedYouTubeVideo[],
  posts: BlogPost[],
): RelatedLink[] {
  const links: RelatedLink[] = [];
  const seen = new Set<string>([`/episodes/${video.id}`]);

  const add = (href: string, title: string) => {
    if (links.length >= RELATED_LIMIT || seen.has(href) || !title.trim()) {
      return;
    }
    seen.add(href);
    links.push({ href, title });
  };

  const companionSlug = companionPostByVideoId[video.id];
  if (companionSlug) {
    const companion = posts.find((post) => post.slug === companionSlug);
    if (companion) {
      add(`/blog/${companion.slug}`, companion.title);
    }
  }

  const spacexIds = SPACEX_RELATED_EPISODE_IDS as readonly string[];
  if (spacexIds.includes(video.id)) {
    for (const relatedId of spacexIds) {
      const related = videos.find((item) => item.id === relatedId);
      if (related) {
        add(`/episodes/${related.id}`, related.title);
      }
    }
  }

  const nearest = [...videos]
    .filter((item) => item.id !== video.id)
    .sort((a, b) => {
      const delta =
        Math.abs(publishedTime(a.publishedAt) - publishedTime(video.publishedAt)) -
        Math.abs(publishedTime(b.publishedAt) - publishedTime(video.publishedAt));
      if (delta !== 0) {
        return delta;
      }
      return a.id.localeCompare(b.id);
    });

  for (const item of nearest) {
    add(`/episodes/${item.id}`, item.title);
  }

  return links;
}
