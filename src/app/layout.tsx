import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/lib/site";
import { canonicalOrigin, getSiteUrl, isPreviewDeployment } from "@/lib/site-url";
import "./globals.css";

const sourceSans = localFont({
  src: "../fonts/source-sans-3-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-source-sans",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: site.name,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.host }],
  alternates: {
    canonical: canonicalOrigin,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    url: canonicalOrigin,
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: isPreviewDeployment()
    ? { index: false, follow: false }
    : { index: true, follow: true },
  verification: {
    google: "uH3BdjRMRXOnyn9D63tSofTn-XnNHzqvdk5yvazbm-E",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: canonicalOrigin,
  description: site.description,
  publisher: {
    "@type": "Organization",
    name: site.name,
    sameAs: [site.youtubeUrl, site.spotifyUrl],
  },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" className={`${sourceSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <SiteHeader />
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
