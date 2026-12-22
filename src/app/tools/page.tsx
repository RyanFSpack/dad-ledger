import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { SAVINGS_YIELD_CALCULATOR_PATH } from "@/data/spacex-trump-accounts";
import { pageMeta } from "@/lib/metadata";

export const metadata: Metadata = pageMeta({
  title: "Tools",
  description:
    "Plain calculators for dads. Start with the savings yield gap, then check the rest of the household ledger.",
  path: "/tools",
});

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <PageIntro
        kicker="Bank of Dad"
        title="Tools"
        lede="Short calculators that turn a statement into a dollar figure. Educational only, not financial advice."
      />
      <ul className="mt-12 grid gap-5 sm:grid-cols-2">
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
    </div>
  );
}
