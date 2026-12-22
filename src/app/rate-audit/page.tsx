import type { Metadata } from "next";
import Link from "next/link";
import { RateAuditForm } from "@/components/rate-audit-form";
import { pageMeta } from "@/lib/metadata";

const TITLE = "The 15-Minute Bank of Dad Rate & Bill Audit";
const SUBTITLE =
  "A free one-page printable to check your interest rates and monthly bills, so you can find where your family is overpaying.";

export const metadata: Metadata = pageMeta({
  title: TITLE,
  description: SUBTITLE,
  path: "/rate-audit",
});

export default function RateAuditPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <header className="max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {TITLE}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">{SUBTITLE}</p>
      </header>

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
        <Link className="text-link font-semibold" href="/tools/savings-yield-gap-calculator">
          Savings Yield Gap Calculator
        </Link>
        .
      </p>
    </div>
  );
}
