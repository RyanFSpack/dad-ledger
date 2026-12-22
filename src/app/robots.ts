import type { MetadataRoute } from "next";
import { canonicalOrigin, isPreviewDeployment } from "@/lib/site-url";

const privatePaths = [
  "/rate-audit/app",
  "/rate-audit/thank-you",
  "/kajabi/",
];

const publicBots = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "GPTBot",
  "PerplexityBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
] as const;

export default function robots(): MetadataRoute.Robots {
  if (isPreviewDeployment()) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  const publicRule = {
    allow: "/",
    disallow: privatePaths,
  };

  return {
    rules: [
      {
        userAgent: "*",
        ...publicRule,
      },
      ...publicBots.map((userAgent) => ({
        userAgent,
        ...publicRule,
      })),
    ],
    sitemap: `${canonicalOrigin}/sitemap.xml`,
    host: canonicalOrigin,
  };
}
