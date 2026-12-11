import { site } from "@/lib/site";

/**
 * Origin used for canonical links, the sitemap, and robots.
 * This is metadata only. It does not attach a domain or change DNS.
 */
export const canonicalOrigin = site.canonicalOrigin;

export function canonicalUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return new URL(normalized, canonicalOrigin).toString();
}

/**
 * Origin for metadataBase, so generated assets such as the Open Graph
 * image resolve on the deployment that is actually serving the page.
 * Canonical tags stay on https://www.dadledger.com.
 */
function httpsOrigin(host: string): string {
  const bare = host.trim().replace(/\/$/, "").replace(/^https?:\/\//, "");
  return `https://${bare}`;
}

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (configured) {
    return configured;
  }

  if (process.env.VERCEL_ENV === "production") {
    const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
    if (productionHost) {
      return httpsOrigin(productionHost);
    }
  }

  const vercelHost = process.env.VERCEL_URL?.trim();
  if (vercelHost) {
    return httpsOrigin(vercelHost);
  }

  return "http://localhost:3000";
}

export function isPreviewDeployment(): boolean {
  return process.env.VERCEL_ENV === "preview";
}
