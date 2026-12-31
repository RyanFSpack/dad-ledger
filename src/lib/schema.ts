import { companionVideoByPostSlug } from "@/data/companions";
import { site, siteSameAs } from "@/lib/site";
import { shareImageSize } from "@/lib/share-image";
import { canonicalOrigin, canonicalUrl } from "@/lib/site-url";

export type FaqItem = {
  question: string;
  answer: string;
};

export type BreadcrumbItem = {
  name: string;
  path: string;
};

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function iso8601Duration(totalSeconds: number): string | undefined {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return undefined;
  }

  const seconds = Math.round(totalSeconds);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  let value = "PT";
  if (hours > 0) {
    value += `${hours}H`;
  }
  if (minutes > 0) {
    value += `${minutes}M`;
  }
  if (remainder > 0 || value === "PT") {
    value += `${remainder}S`;
  }
  return value;
}

export const personId = `${canonicalOrigin}/about#person`;
export const organizationId = `${canonicalOrigin}/#organization`;
export const websiteId = `${canonicalOrigin}/#website`;

export function personSchema(): Record<string, unknown> {
  return {
    "@type": "Person",
    "@id": personId,
    name: site.host,
    alternateName: site.hostShortName,
    url: canonicalUrl("/about"),
    description: site.bio,
    jobTitle: "Host of The Dad Ledger",
    sameAs: [...siteSameAs],
  };
}

export function organizationLogoUrl(): string {
  return canonicalUrl("/opengraph-image");
}

export function youtubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function blogPostImageUrl(post: {
  slug: string;
  youtubeId?: string;
}): string {
  const videoId = post.youtubeId || companionVideoByPostSlug[post.slug];
  if (videoId) {
    return youtubeThumbnailUrl(videoId);
  }
  return organizationLogoUrl();
}

export function organizationSchema(): Record<string, unknown> {
  return {
    "@type": "Organization",
    "@id": organizationId,
    name: site.name,
    url: canonicalOrigin,
    description: site.seoDescription,
    logo: {
      "@type": "ImageObject",
      url: organizationLogoUrl(),
      width: shareImageSize.width,
      height: shareImageSize.height,
    },
    founder: { "@id": personId },
    sameAs: [...siteSameAs],
  };
}

export function websiteSchema(): Record<string, unknown> {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    name: site.name,
    url: canonicalOrigin,
    description: site.seoDescription,
    inLanguage: "en-US",
    publisher: { "@id": organizationId },
    author: { "@id": personId },
  };
}

export function siteGraphSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [organizationSchema(), personSchema(), websiteSchema()],
  };
}

export function breadcrumbSchema(
  items: BreadcrumbItem[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function faqPageSchema(faqs: FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function profilePageSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: `About ${site.host}`,
    url: canonicalUrl("/about"),
    mainEntity: { "@id": personId },
    isPartOf: { "@id": websiteId },
  };
}

export function blogPostingSchema({
  title,
  description,
  path,
  datePublished,
  image,
}: {
  title: string;
  description: string;
  path: string;
  datePublished?: string;
  image: string;
}): Record<string, unknown> {
  const url = canonicalUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    image,
    url,
    mainEntityOfPage: url,
    inLanguage: "en-US",
    author: { "@id": personId },
    publisher: { "@id": organizationId },
    isPartOf: { "@id": websiteId },
    ...(datePublished
      ? { datePublished, dateModified: datePublished }
      : {}),
  };
}

export function webPageSchema({
  name,
  description,
  path,
  type = "WebPage",
}: {
  name: string;
  description: string;
  path: string;
  type?: "WebPage" | "CollectionPage" | "AboutPage";
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": type,
    name,
    description,
    url: canonicalUrl(path),
    isPartOf: { "@id": websiteId },
    about: { "@id": organizationId },
    author: { "@id": personId },
  };
}
