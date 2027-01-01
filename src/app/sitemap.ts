import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { getAllYouTubeVideos } from "@/lib/video-archive";
import { canonicalUrl } from "@/lib/site-url";

function parsePublishedDate(value: string): Date | undefined {
  if (!value) {
    return undefined;
  }
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? undefined : new Date(timestamp);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = getPosts();
  let videos: Awaited<ReturnType<typeof getAllYouTubeVideos>> = [];
  try {
    videos = await getAllYouTubeVideos();
  } catch {
    videos = [];
  }

  return [
    {
      url: canonicalUrl("/"),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: canonicalUrl("/episodes"),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: canonicalUrl("/podcast"),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: canonicalUrl("/blog"),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: canonicalUrl("/about"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: canonicalUrl("/privacy"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: canonicalUrl("/rate-audit"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: canonicalUrl("/spacex-shares-trump-accounts"),
      lastModified: "2026-12-22",
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: canonicalUrl("/tools"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: canonicalUrl("/tools/savings-yield-gap-calculator"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: canonicalUrl("/tools/compounding-clock"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: canonicalUrl("/tools/cybercab-fleet"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...posts.map((post) => ({
      url: canonicalUrl(`/blog/${post.slug}`),
      lastModified: post.date || undefined,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    ...videos.map((video) => ({
      url: canonicalUrl(`/episodes/${video.id}`),
      lastModified: parsePublishedDate(video.publishedAt),
      changeFrequency: "monthly" as const,
      priority: video.isShort ? 0.5 : 0.7,
    })),
  ];
}
