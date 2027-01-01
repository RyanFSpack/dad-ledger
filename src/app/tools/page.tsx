import type { Metadata } from "next";
import Link from "next/link";
import { AeoSummary } from "@/components/aeo-summary";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { PageIntro } from "@/components/page-intro";
import { CYBERCAB_FLEET_PATH } from "@/data/cybercab-fleet";
import { toolsFaqs } from "@/data/page-faqs";
import { SAVINGS_YIELD_CALCULATOR_PATH } from "@/data/spacex-trump-accounts";
import { COMPOUNDING_CLOCK_PATH } from "@/lib/compounding-clock";
import { pageMeta } from "@/lib/metadata";
import { breadcrumbSchema, faqPageSchema, webPageSchema } from "@/lib/schema";

const TOOLS_TITLE = "Dad Ledger Tools: Savings Yield and Household Checks";
const TOOLS_DESCRIPTION =
  "Plain calculators for dads. Start with the savings yield gap, then check rates, bills, and the rest of the household ledger. Educational only.";

export const metadata: Metadata = pageMeta({
  title: TOOLS_TITLE,
  description: TOOLS_DESCRIPTION,
  path: "/tools",
  absoluteTitle: true,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Tools", path: "/tools" },
];

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <JsonLd
        data={webPageSchema({
          name: TOOLS_TITLE,
          description: TOOLS_DESCRIPTION,
          path: "/tools",
          type: "CollectionPage",
        })}
      />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqPageSchema(toolsFaqs)} />

      <Breadcrumbs items={crumbs} />
      <div className="mt-6">
        <PageIntro
          kicker="Bank of Dad"
          title="Tools"
          lede="Short calculators that turn a statement into a dollar figure. Educational only, not financial advice."
        />
      </div>
      <AeoSummary
        answer="The Dad Ledger tools page lists free educational calculators for household money. Start with the Savings Yield Gap Calculator to compare a current savings APY with a higher-yield APY, then use the Rate and Bill Check for rates and monthly bills. These tools are educational only, not personal financial advice."
        takeaways={[
          "Open the Savings Yield Gap Calculator to compare two APYs in dollars.",
          "Use the Rate and Bill Check to list household rates and monthly bills.",
          "Both tools are educational and are not personal financial advice.",
        ]}
      />
      <ul className="mt-12 grid gap-5 sm:grid-cols-2">
        <li className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-2xl font-semibold tracking-tight">
            <Link className="text-link" href={COMPOUNDING_CLOCK_PATH}>
              Compounding &amp; Trump Account Clock
            </Link>
          </h2>
          <p className="mt-3 text-ink-soft">
            The Compounding &amp; Trump Account Clock shows how a child&apos;s
            starting age, a monthly habit through age 18, and an optional $1,000
            seed could compound by ages 18, 30 and 65, using illustrative
            returns.
          </p>
          <p className="mt-4">
            <Link className="text-link" href={COMPOUNDING_CLOCK_PATH}>
              Open the Compounding &amp; Trump Account Clock
            </Link>
          </p>
        </li>
        <li className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-2xl font-semibold tracking-tight">
            <Link className="text-link" href={CYBERCAB_FLEET_PATH}>
              Cybercab Fleet Calculator
            </Link>
          </h2>
          <p className="mt-3 text-ink-soft">
            Free Cybercab fleet calculator. See how 1 to 25 cars could earn, what
            they cost, and how many it could take to replace a paycheck.
          </p>
          <p className="mt-4">
            <Link className="text-link" href={CYBERCAB_FLEET_PATH}>
              Open the Cybercab Fleet Calculator
            </Link>
          </p>
        </li>
        <li className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-2xl font-semibold tracking-tight">
            <Link className="text-link" href={SAVINGS_YIELD_CALCULATOR_PATH}>
              Savings Yield Gap Calculator
            </Link>
          </h2>
          <p className="mt-3 text-ink-soft">
            See the yearly and multi-year interest left behind when cash sits
            at a big-bank rate instead of a higher-yield account.
          </p>
        </li>
        <li className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-2xl font-semibold tracking-tight">
            <Link className="text-link" href="/rate-audit">
              Rate &amp; Bill Check
            </Link>
          </h2>
          <p className="mt-3 text-ink-soft">
            A free printable audit for savings, cards, and monthly bills.
          </p>
        </li>
      </ul>
      <FaqSection faqs={toolsFaqs} />
    </div>
  );
}
