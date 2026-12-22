import type { Metadata } from "next";
import Link from "next/link";
import { AeoSummary } from "@/components/aeo-summary";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { RateAuditForm } from "@/components/rate-audit-form";
import { rateAuditFaqs } from "@/data/page-faqs";
import { pageMeta } from "@/lib/metadata";
import { breadcrumbSchema, faqPageSchema, webPageSchema } from "@/lib/schema";

const TITLE = "Free Bank of Dad Rate and Bill Audit for Households";
const DESCRIPTION =
  "A free Dad Ledger printable and household check for interest rates and monthly bills, so a family can see where money may be leaking. Educational only.";

export const metadata: Metadata = pageMeta({
  title: TITLE,
  description: DESCRIPTION,
  path: "/rate-audit",
  absoluteTitle: true,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Rate and Bill Audit", path: "/rate-audit" },
];

export default function RateAuditPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <JsonLd
        data={webPageSchema({
          name: TITLE,
          description: DESCRIPTION,
          path: "/rate-audit",
        })}
      />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqPageSchema(rateAuditFaqs)} />

      <Breadcrumbs items={crumbs} />
      <header className="mt-6 max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          The 15-Minute Bank of Dad Rate &amp; Bill Audit
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          A free one-page printable to check your interest rates and monthly
          bills, so you can find where your family is overpaying.
        </p>
      </header>

      <AeoSummary
        answer="The Bank of Dad Rate and Bill Audit is a free educational tool from The Dad Ledger. Request the one-page printable, then list household interest rates and monthly bills to spot possible leaks. It does not require uploading statements. It is educational only, not financial, tax, or legal advice."
        takeaways={[
          "Use the form on this page to request the printable.",
          "The on-site Rate and Bill Check is a short household list, not a product pitch.",
          "Related films and essays live on the Episodes and Blog pages.",
        ]}
      />

      <div className="mt-8 max-w-xl">
        <RateAuditForm />
      </div>

      <p className="mt-4 text-base text-ink-soft">
        Sign up and we&apos;ll email you a copy.
      </p>

      <p className="mt-6 text-sm text-ink-soft">
        Educational only, not financial advice.
      </p>

      <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft">
        Want the savings math first? Use the{" "}
        <Link
          className="text-link font-semibold"
          href="/tools/savings-yield-gap-calculator"
        >
          Savings Yield Gap Calculator
        </Link>
        .
      </p>

      <p className="mt-8 text-sm">
        <Link className="text-link font-semibold" href="/episodes">
          Watch related episodes
        </Link>
        {" · "}
        <Link className="text-link font-semibold" href="/blog">
          Read the essays
        </Link>
        {" · "}
        <Link className="text-link font-semibold" href="/tools">
          All tools
        </Link>
      </p>

      <FaqSection faqs={rateAuditFaqs} />
    </div>
  );
}
