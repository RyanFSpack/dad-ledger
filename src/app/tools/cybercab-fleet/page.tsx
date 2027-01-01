import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CybercabFleetApp } from "@/components/cybercab-fleet-app";
import { CybercabFleetWatchCard } from "@/components/cybercab-fleet-watch-card";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { SignupForm } from "@/components/signup-form";
import {
  cybercabFleetFaqs,
  CYBERCAB_FLEET_PATH,
  EP32_EPISODE_PATH,
  FLEET_DISCLAIMER,
  FLEET_EYEBROW,
  FLEET_H1,
  FLEET_META_DESCRIPTION,
  FLEET_PAGE_DISCLAIMER,
  FLEET_SUBTITLE,
  FLEET_TITLE,
} from "@/data/cybercab-fleet";
import {
  formatFleetUsd,
  roundDisplay,
  snapshotFleet,
} from "@/lib/cybercab-fleet";
import { breadcrumbSchema, faqPageSchema, organizationId } from "@/lib/schema";
import { canonicalUrl } from "@/lib/site-url";

const pageUrl = canonicalUrl(CYBERCAB_FLEET_PATH);
const defaults = snapshotFleet();

export const metadata: Metadata = {
  title: { absolute: FLEET_TITLE },
  description: FLEET_META_DESCRIPTION,
  alternates: { canonical: pageUrl },
  openGraph: {
    title: FLEET_TITLE,
    description: FLEET_META_DESCRIPTION,
    url: pageUrl,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: FLEET_TITLE,
    description: FLEET_META_DESCRIPTION,
  },
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Tools", path: "/tools" },
  { name: "Cybercab Fleet Calculator", path: CYBERCAB_FLEET_PATH },
];

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Cybercab Fleet Calculator",
  description: FLEET_META_DESCRIPTION,
  url: pageUrl,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  publisher: { "@id": organizationId },
  isBasedOn: canonicalUrl(EP32_EPISODE_PATH),
};

export default function CybercabFleetPage() {
  const summary = `Default Base case, one financed car: ${formatFleetUsd(roundDisplay(defaults.fleet.netCashFlow, 0))} a year, ${formatFleetUsd(roundDisplay(defaults.fleet.netCashFlow / 12, 0))} a month, full-cost payback ${defaults.payback.fullCostLabel}, break-even about ${roundDisplay(defaults.breakEven.paidMilesPerDay ?? 0, 1)} paid miles a day.`;

  return (
    <div className="cybercab-fleet">
      <JsonLd data={appSchema} />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqPageSchema(cybercabFleetFaqs)} />

      <section className="cf-hero cf-navy" aria-labelledby="fleet-hero-heading">
        <div className="cf-wrap">
          <Breadcrumbs items={crumbs} />
          <p className="cf-kicker mt-4">{FLEET_EYEBROW}</p>
          <h1 id="fleet-hero-heading">{FLEET_H1}</h1>
          <p className="cf-hero-answer">{FLEET_SUBTITLE}</p>
          <p className="cf-quiet">{FLEET_PAGE_DISCLAIMER}</p>
          <p className="cf-quiet">{FLEET_DISCLAIMER}</p>
        </div>
      </section>

      <noscript>
        <section className="cf-band cf-cream">
          <div className="cf-wrap">
            <p>{summary}</p>
          </div>
        </section>
      </noscript>
      <p className="sr-only">{summary}</p>

      <CybercabFleetApp
        afterSources={
          <>
            <CybercabFleetWatchCard />
            <div className="cf-signup">
              <SignupForm />
            </div>
          </>
        }
      />

      <section className="cf-band cf-cream">
        <div className="cf-wrap">
          <FaqSection faqs={cybercabFleetFaqs} />
          <p className="mt-6 text-sm text-[#0B132B]">{FLEET_DISCLAIMER}</p>
        </div>
      </section>
    </div>
  );
}
