import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Thank you",
    description: site.description,
    path: "/rate-audit/thank-you",
  }),
  robots: {
    index: false,
    follow: false,
  },
};

export default function RateAuditThankYouPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <header className="max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Thank you
        </h1>
      </header>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="button button-primary" href="/rate-audit/app">
          Start the Rate &amp; Bill Check
        </Link>
        <a
          className="button button-primary"
          href="/downloads/dad-ledger-rate-bill-audit.pdf"
          download
        >
          Download the PDF
        </a>
      </div>

      <p className="mt-4 text-base text-ink-soft">
        Check your email for a copy too.
      </p>

      <p className="mt-8 text-sm">
        <Link className="text-link font-semibold" href="/episodes">
          Watch the latest episodes
        </Link>
        {" · "}
        <Link className="text-link font-semibold" href="/">
          Back to home
        </Link>
      </p>
    </div>
  );
}
