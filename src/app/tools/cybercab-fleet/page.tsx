import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CybercabFleetApp } from "@/components/cybercab-fleet-app";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import {
  cybercabFleetFaqs,
  CYBERCAB_FLEET_PATH,
  EP32_EPISODE_PATH,
  FLEET_DIRECT_ANSWER,
  FLEET_DISCLAIMER,
  FLEET_EYEBROW,
  FLEET_H1,
  FLEET_META_DESCRIPTION,
  FLEET_NOT_AFFILIATED,
  FLEET_PERSONAL_USE_DETAIL,
  FLEET_PERSONAL_USE_NOTE,
  FLEET_PRICE_NOTES,
  FLEET_Q2_2027_NOTE,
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
const fiveCars = snapshotFleet({ cars: 5 });
const tenCars = snapshotFleet({ cars: 10 });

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
  return (
    <div className="cybercab-fleet">
      <JsonLd data={appSchema} />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqPageSchema(cybercabFleetFaqs)} />

      <section className="cf-hero cf-navy" aria-labelledby="fleet-hero-heading">
        <div className="cf-wrap">
          <Breadcrumbs items={crumbs} />
          <p className="cf-kicker mt-8">{FLEET_EYEBROW}</p>
          <h1 id="fleet-hero-heading">{FLEET_H1}</h1>
          <p className="cf-hero-answer">{FLEET_DIRECT_ANSWER}</p>
          <p className="cf-quiet">{FLEET_PERSONAL_USE_NOTE}</p>
          <details className="cf-quiet">
            <summary>Owner terms</summary>
            <p className="mt-2">{FLEET_PERSONAL_USE_DETAIL}</p>
            <p className="mt-2">{FLEET_Q2_2027_NOTE}</p>
            <p className="mt-2">{FLEET_PRICE_NOTES}</p>
          </details>
        </div>
      </section>

      <section className="cf-band cf-cream" aria-labelledby="default-results-heading">
        <div className="cf-wrap">
          <h2 id="default-results-heading" className="text-3xl">
            Default Base results
          </h2>
          <p className="mt-3 max-w-3xl leading-relaxed">
            One financed car in the Base case nets{" "}
            {formatFleetUsd(roundDisplay(defaults.fleet.netCashFlow, 0))} a year,
            or {formatFleetUsd(roundDisplay(defaults.fleet.netCashFlow / 12, 0))} a
            month, before income tax. Five cars net{" "}
            {formatFleetUsd(roundDisplay(fiveCars.fleet.netCashFlow, 0))} a year. Ten cars net{" "}
            {formatFleetUsd(roundDisplay(tenCars.fleet.netCashFlow, 0))} a year. Full-cost payback is{" "}
            {defaults.payback.fullCostLabel}. Break-even is about{" "}
            {roundDisplay(defaults.breakEven.paidMilesPerDay ?? 0, 1)} paid miles
            a day. Illustrative only.
          </p>
          <div className="cf-table-wrap mt-6">
            <table>
              <caption>Worked Base case, one car, illustrative</caption>
              <thead>
                <tr>
                  <th>Line</th>
                  <th>Per year</th>
                  <th>Per month</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>Gross fares</th>
                  <td>{formatFleetUsd(defaults.perCar.grossFares)}</td>
                  <td>{formatFleetUsd(defaults.perCar.grossFares / 12)}</td>
                </tr>
                <tr>
                  <th>Tesla&apos;s assumed 35%</th>
                  <td>{formatFleetUsd(-defaults.perCar.teslaShare)}</td>
                  <td>{formatFleetUsd(-defaults.perCar.teslaShare / 12)}</td>
                </tr>
                <tr>
                  <th>Owner revenue</th>
                  <td>{formatFleetUsd(defaults.perCar.ownerRevenue)}</td>
                  <td>{formatFleetUsd(defaults.perCar.ownerRevenue / 12)}</td>
                </tr>
                <tr>
                  <th>Net, before income tax</th>
                  <td>{formatFleetUsd(roundDisplay(defaults.perCar.netCashFlow, 0))}</td>
                  <td>
                    {formatFleetUsd(roundDisplay(defaults.perCar.netCashFlow / 12, 0))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <CybercabFleetApp />

      <section className="cf-band cf-cream">
        <div className="cf-wrap">
          <FaqSection faqs={cybercabFleetFaqs} />
          <p className="mt-8 text-sm text-[#3e4a45]">
            {FLEET_DISCLAIMER} {FLEET_NOT_AFFILIATED}
          </p>
        </div>
      </section>
    </div>
  );
}
