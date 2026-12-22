import type { Metadata } from "next";
import { excerpt } from "@/lib/text";
import { canonicalUrl } from "@/lib/site-url";

export function clipMetaDescription(value: string, max = 155): string {
  const clipped = excerpt(value, max);
  return clipped.endsWith("…") ? clipped : clipped;
}

export function pageMeta({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  absoluteTitle?: boolean;
}): Metadata {
  const url = canonicalUrl(path);
  const clipped = clipMetaDescription(description);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: clipped,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: clipped,
      url,
      type,
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: clipped,
    },
  };
}
