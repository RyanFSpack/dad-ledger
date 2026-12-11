import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { canonicalUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();

  return [
    { url: canonicalUrl("/"), changeFrequency: "daily", priority: 1 },
    { url: canonicalUrl("/episodes"), changeFrequency: "daily", priority: 0.8 },
    { url: canonicalUrl("/podcast"), changeFrequency: "daily", priority: 0.8 },
    { url: canonicalUrl("/blog"), changeFrequency: "weekly", priority: 0.6 },
    { url: canonicalUrl("/about"), changeFrequency: "monthly", priority: 0.4 },
    { url: canonicalUrl("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    ...posts.map((post) => ({
      url: canonicalUrl(`/blog/${post.slug}`),
      lastModified: post.date || undefined,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
