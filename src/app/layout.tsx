import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { JsonLd } from "@/components/json-ld";
import { SiteChrome } from "@/components/site-chrome";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { siteGraphSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import {
  canonicalOrigin,
  canonicalUrl,
  getSiteUrl,
  isPreviewDeployment,
} from "@/lib/site-url";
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
    default: "The Dad Ledger: Plain-Language Money for Dad Households",
    template: `%s · ${site.name}`,
  },
  description: site.seoDescription,
  applicationName: site.name,
  authors: [{ name: site.host, url: canonicalUrl("/about") }],
  creator: site.host,
  publisher: site.name,
  alternates: {
    canonical: canonicalUrl("/"),
    types: {
      "text/plain": [
        { url: "/llms.txt", title: "llms.txt" },
        { url: "/llms-full.txt", title: "llms-full.txt" },
      ],
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    url: canonicalUrl("/"),
    title: "The Dad Ledger: Plain-Language Money for Dad Households",
    description: site.seoDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: "The Dad Ledger: Plain-Language Money for Dad Households",
    description: site.seoDescription,
  },
  robots: isPreviewDeployment()
    ? { index: false, follow: false }
    : { index: true, follow: true },
  verification: {
    google: "uH3BdjRMRXOnyn9D63tSofTn-XnNHzqvdk5yvazbm-E",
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
        <link rel="describedby" href={`${canonicalOrigin}/llms.txt`} />
        <SiteChrome header={<SiteHeader />} footer={<SiteFooter />}>
          {children}
        </SiteChrome>
        <JsonLd data={siteGraphSchema()} />
      </body>
    </html>
  );
}
