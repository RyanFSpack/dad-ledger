import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ClockOpeningMonument } from "@/components/clock-opening-monument";
import { CompoundingClockApp } from "@/components/compounding-clock-app";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { ScrollReveal } from "@/components/scroll-reveal";
import { compoundingClockFaqs } from "@/data/page-faqs";
import {
  COMPOUNDING_CLOCK_PATH,
  defaultClockInputs,
  formatClockUsd,
  openingContrast,
  parseClockSearchParams,
  snapshotClock,
} from "@/lib/compounding-clock";
import { breadcrumbSchema, faqPageSchema, organizationId } from "@/lib/schema";
import { canonicalUrl } from "@/lib/site-url";

const TITLE = "Compounding & Trump Account Clock for Kids | The Dad Ledger";
const DESCRIPTION =
  "See $1,000 at birth grow to an illustrative $81,273 at 65, versus $14,974 from age 25, at 7% real. Then set your child's clock. Education, not financial advice.";
const OG_TITLE = "The clock does the heavy lifting.";
const OG_DESCRIPTION =
  "$1,000 at birth: an illustrative $81,273 at age 65. The same $1,000 at age 25: $14,974. Same dollars, same illustrative 7% real return. Just 25 more years on the clock.";
const ENTITY_SUMMARY =
  "The Compounding & Trump Account Clock is a free calculator from The Dad Ledger, hosted by Ryan Fields-Spack. It is part of Bank of Dad family finance, alongside this site's calculators and episodes, and shows how starting early can change a child's illustrative balance. Education, not financial advice.";

const pageUrl = canonicalUrl(COMPOUNDING_CLOCK_PATH);

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: pageUrl },
  openGraph: {
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    url: pageUrl,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: OG_TITLE,
    description: OG_DESCRIPTION,
  },
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Tools", path: "/tools" },
  { name: "Compounding & Trump Account Clock", path: COMPOUNDING_CLOCK_PATH },
];

const appSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "The Compounding & Trump Account Clock",
  description: DESCRIPTION,
  url: pageUrl,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  publisher: { "@id": organizationId },
};

export default async function CompoundingClockPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = parseClockSearchParams({
    age: params.age,
    monthly: params.monthly,
  });
  const contrast = openingContrast();
  const defaults = snapshotClock(
    defaultClockInputs({
      startAge: query.startAge,
      monthly: query.monthly,
    }),
  );

  return (
    <div className="compounding-clock">
      <JsonLd data={appSchema} />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqPageSchema(compoundingClockFaqs)} />

      <section className="cc-hero cc-navy" aria-labelledby="clock-hero-heading">
        <div className="cc-wrap">
          <div className="cc-hero-copy">
            <Breadcrumbs items={crumbs} />
            <p className="cc-section-label mt-8">01 / THE CLOCK</p>
            <h1 id="clock-hero-heading" className="cc-hero-title">
              The clock does the heavy lifting.
            </h1>
            <p className="cc-hero-beat">
              Same $1,000. Same return. Just 25 more years.
            </p>
            <p className="sr-only">
              $1,000 at birth grows to {formatClockUsd(contrast.birthDisplay)} at
              age 65. The same $1,000 started at age 25 grows to{" "}
              {formatClockUsd(contrast.delayedDisplay)} at age 65. That is{" "}
              {contrast.ratioDisplay}× larger. Annual compounding.
            </p>
          </div>
          <div className="cc-hero-stage">
            <ClockOpeningMonument />
          </div>
          <p className="cc-hero-caption">
            Illustrative math at a 7% real (inflation-adjusted) annual return.
            Education, not financial advice.
          </p>
        </div>
      </section>

      <section className="cc-band cc-cream" aria-labelledby="levers-heading">
        <div className="cc-wrap">
          <ScrollReveal>
            <p className="cc-section-label">02 / THE LEVERS</p>
            <h2 id="levers-heading" className="mt-6 text-4xl sm:text-5xl">
              Why time beats timing
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed">
              A dad can pick when the clock starts.
            </p>
          </ScrollReveal>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            <li>
              <ScrollReveal delayMs={40}>
                <article className="cc-lever-card h-full">
                  <h3 className="text-2xl">Start year</h3>
                  <p className="mt-3 leading-relaxed">
                    Every year before adulthood compounds.
                  </p>
                </article>
              </ScrollReveal>
            </li>
            <li>
              <ScrollReveal delayMs={90}>
                <article className="cc-lever-card h-full">
                  <h3 className="text-2xl">Automatic monthly habit</h3>
                  <p className="mt-3 leading-relaxed">
                    A small amount each month through 18.
                  </p>
                </article>
              </ScrollReveal>
            </li>
            <li>
              <ScrollReveal delayMs={140}>
                <article className="cc-lever-card h-full">
                  <h3 className="text-2xl">Optional seed capital</h3>
                  <p className="mt-3 leading-relaxed">
                    An optional $1,000 head start.
                  </p>
                </article>
              </ScrollReveal>
            </li>
          </ol>
          <ScrollReveal delayMs={80}>
            <p className="mt-10 text-lg font-semibold">
              Contributions stop at 18. The clock keeps running.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <div className="sr-only">
        <p>
          Default illustrative clock starting at age {query.startAge} with{" "}
          {formatClockUsd(query.monthly)} a month:{" "}
          {formatClockUsd(defaults.at18.balance)} at age 18,{" "}
          {formatClockUsd(defaults.at30.balance)} at age 30, and{" "}
          {formatClockUsd(defaults.at65.balance)} at age 65. Monthly
          compounding.
        </p>
      </div>

      <CompoundingClockApp
        initialAge={query.startAge}
        initialMonthly={query.monthly}
      />

      <section className="cc-band cc-cream">
        <div className="cc-wrap">
          <p className="max-w-3xl text-sm leading-relaxed text-[#3e4a45]">
            {ENTITY_SUMMARY}
          </p>
          <FaqSection faqs={compoundingClockFaqs} />
        </div>
      </section>
    </div>
  );
}
