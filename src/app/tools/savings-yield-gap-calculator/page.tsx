import type { Metadata } from "next";
import Link from "next/link";
import { AeoSummary } from "@/components/aeo-summary";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { SavingsYieldGapCalculator } from "@/components/savings-yield-gap-calculator";
import { savingsYieldFaqs } from "@/data/page-faqs";
import { SAVINGS_YIELD_CALCULATOR_PATH } from "@/data/spacex-trump-accounts";
import { pageMeta } from "@/lib/metadata";
import {
  breadcrumbSchema,
  faqPageSchema,
  organizationId,
} from "@/lib/schema";
import { canonicalUrl } from "@/lib/site-url";

const TITLE = "Savings Yield Gap Calculator for Family Savings Cash";
const DESCRIPTION =
  "See how much interest a family leaves behind when savings sit at a typical big-bank APY instead of a higher-yield account. Educational only.";

export const metadata: Metadata = pageMeta({
  title: TITLE,
  description: DESCRIPTION,
  path: SAVINGS_YIELD_CALCULATOR_PATH,
  absoluteTitle: true,
});

const pageUrl = canonicalUrl(SAVINGS_YIELD_CALCULATOR_PATH);

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Tools", path: "/tools" },
  { name: "Savings Yield Gap Calculator", path: SAVINGS_YIELD_CALCULATOR_PATH },
];

const appSchema = {
  "@context": "https://schema.org",
  "@type": ["WebApplication", "SoftwareApplication"],
  name: "Savings Yield Gap Calculator",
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

export default function SavingsYieldGapCalculatorPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <JsonLd data={appSchema} />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqPageSchema(savingsYieldFaqs)} />

      <Breadcrumbs items={crumbs} />
      <header className="mt-6 max-w-2xl">
        <p className="kicker">Tools</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          Savings Yield Gap Calculator
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          Put in the balance, the APY on the statement, and a higher-yield
          comparison. The calculator shows the first-year gap and the
          compounding gap over 1, 5, 10, or 18 years.
        </p>
      </header>

      <AeoSummary
        answer="The Savings Yield Gap Calculator shows how much interest a family may leave behind when cash sits at a typical big-bank APY instead of a higher-yield account. Enter the balance, the statement APY, and a comparison rate. The result is educational math, not personal financial advice."
        takeaways={[
          "APY already includes compounding.",
          "Default rates are stand-ins. Confirm the APY on the household statement.",
          "After the number, the next household step is the Rate and Bill Check.",
        ]}
      />

      <div className="mt-10">
        <SavingsYieldGapCalculator />
      </div>

      <div className="prose mt-12 text-base leading-relaxed">
        <h2>How the math works</h2>
        <p>
          APY already includes compounding. The calculator converts each APY
          into a monthly rate, then grows the starting balance and any monthly
          deposit for the years you pick. The gap is the difference between
          those two ending balances.
        </p>
        <p>
          The 0.40% default is a round stand-in for a typical big-bank savings
          rate. The FDIC national average savings rate on this site&apos;s
          November 2026 benchmark is 0.39%. The 4.25% default matches the top of
          the competitive high-yield range used in the Rate &amp; Bill Check. Your
          bank will differ. Interest is generally taxable.
        </p>
        <p>
          After you have the number, the next household step is the free{" "}
          <Link href="/rate-audit">Rate &amp; Bill Check</Link>. If you came
          here from the SpaceX shares news, the parent dates are on{" "}
          <Link href="/spacex-shares-trump-accounts">
            SpaceX Shares in Trump Accounts
          </Link>
          .
        </p>
        <p>
          <em>
            Educational only. This calculator is general information for
            families, not financial, investment or tax advice. Rates change.
            Confirm the APY on your own statement.
          </em>
        </p>
      </div>

      <FaqSection faqs={savingsYieldFaqs} />
    </div>
  );
}
