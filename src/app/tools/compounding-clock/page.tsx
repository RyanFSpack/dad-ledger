import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CompoundingClockApp } from "@/components/compounding-clock-app";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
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
  const delayedBarWidth = `${(contrast.delayedBalance / contrast.birthBalance) * 100}%`;

  return (
    <div className="compounding-clock">
      <JsonLd data={appSchema} />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqPageSchema(compoundingClockFaqs)} />

      <section className="cc-band cc-navy">
        <div className="cc-wrap">
          <Breadcrumbs items={crumbs} />
          <p className="cc-section-label mt-8">01 / THE CLOCK</p>
          <h1 className="mt-4 max-w-3xl text-4xl sm:mt-6 sm:text-6xl">
            The clock does the heavy lifting.
          </h1>
          <p className="mt-3 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
            {ENTITY_SUMMARY}
          </p>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-100 sm:text-lg">
            Same dollars. Same return. The only difference is how many years the
            money gets to grow. Here&apos;s what that looks like for your kid.
          </p>

          <div className="mt-6 space-y-4 sm:mt-10 sm:space-y-6">
            <p className="text-sm font-semibold tracking-wide text-[#D4AF37]">
              Annual compounding
            </p>
            <div>
              <p className="cc-num text-lg">
                $1,000 at birth → $81,273 at age 65
              </p>
              <div className="cc-bar-track mt-2">
                <div className="cc-bar-fill" style={{ width: "100%" }} />
              </div>
            </div>
            <div>
              <p className="cc-num text-lg">
                $1,000 at age 25 → $14,974 at age 65
              </p>
              <div className="cc-bar-track mt-2">
                <div
                  className="cc-bar-fill cc-bar-fill-muted"
                  style={{ width: delayedBarWidth }}
                />
              </div>
            </div>
            <p className="cc-num text-xl text-[#D4AF37]">
              5.4× larger. Same $1,000. Same return. Zero extra dollars. Just 25
              years on the clock.
            </p>
          </div>

          <p className="mt-8 max-w-2xl text-sm leading-relaxed text-slate-300">
            Illustrative math at a 7% real (inflation-adjusted) annual return.
            Education, not financial advice.
          </p>
        </div>
      </section>

      <section className="cc-band cc-cream" aria-labelledby="levers-heading">
        <div className="cc-wrap">
          <p className="cc-section-label">02 / THE LEVERS</p>
          <h2 id="levers-heading" className="mt-6 text-4xl sm:text-5xl">
            Why time beats timing
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed">
            A dad can&apos;t pick the market&apos;s return. A dad can pick when
            the clock starts, and keep a small habit going.
          </p>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            <li>
              <h3 className="text-2xl">Start year</h3>
              <p className="mt-3 leading-relaxed">
                Every year before adulthood is a year the money gets to
                compound. Start at birth, and the clock has 18 years before your
                kid is grown, then keeps running.
              </p>
            </li>
            <li>
              <h3 className="text-2xl">Automatic monthly habit</h3>
              <p className="mt-3 leading-relaxed">
                A set amount each month, even a small one, contributed through
                age 18. Then it stops, and the balance is left untouched.
              </p>
            </li>
            <li>
              <h3 className="text-2xl">Optional seed capital</h3>
              <p className="mt-3 leading-relaxed">
                An optional $1,000 seed, like the one-time $1,000 Trump Account
                seed. Turn it on or off to see what it adds. It&apos;s a head
                start, not the whole plan.
              </p>
            </li>
          </ol>
          <p className="mt-10 text-lg font-semibold">
            Contributions stop at 18. The clock keeps running for 47 more years.
          </p>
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
          <FaqSection faqs={compoundingClockFaqs} />
        </div>
      </section>
    </div>
  );
}
