"use client";

import { BENCHMARKS } from "@/data/benchmarks";
import { formatUsdRange } from "@/lib/rate-audit/math";
import type { LeakModuleId, RankedAuditSummary } from "@/lib/rate-audit/types";

const MODULE_TITLES: Record<LeakModuleId, string> = {
  savings: "Cash / Emergency Savings",
  credit_cards: "Credit Cards",
  mortgage: "Mortgage",
  auto: "Auto Loans",
  heloc: "HELOC",
  student_loans: "Student Loans",
  insurance: "Insurance",
  wireless_internet: "Phone & Internet",
  subscriptions: "Subscriptions",
};

interface PrintPlanViewProps {
  summary: RankedAuditSummary;
}

export function PrintPlanView({ summary }: PrintPlanViewProps) {
  const unverifiedResults = summary.allResults.filter(
    (r) => r.flags.unverifiedBenchmark || r.flags.excludedFromTotals
  );

  return (
    <section className="hidden bg-white p-6 text-black print:block">
      <header className="border-b border-black pb-3">
        <p className="text-xs font-bold uppercase">
          The Dad Ledger · Building Wealth. Securing Legacy.
        </p>
        <h1 className="mt-1 font-serif text-2xl font-bold">
          The Bank of Dad Rate &amp; Bill Check
        </h1>
        <p className="mt-1 text-base font-bold">
          Estimated Annual Leak Range (Top 3):{" "}
          {formatUsdRange(summary.headlineRange.low, summary.headlineRange.high)}{" "}
          / yr
        </p>
      </header>

      {summary.lockedDoors.length > 0 && (
        <div className="mt-3 border-b border-gray-300 pb-2 text-xs">
          <span className="font-bold">Locked Door Verified — Keep It: </span>
          {summary.lockedDoors.map((id) => MODULE_TITLES[id]).join(", ")}
        </div>
      )}

      <div className="mt-4 space-y-3">
        <h2 className="font-serif text-lg font-bold">Top 3 Likely Leaks</h2>
        {summary.top3.map((result, idx) => (
          <div key={result.id} className="border border-gray-400 p-3">
            <div className="flex items-baseline justify-between">
              <p className="font-bold">
                {idx + 1}. {MODULE_TITLES[result.id]}
              </p>
              <p className="font-bold">
                {formatUsdRange(result.low, result.high)} / yr
              </p>
            </div>
            <p className="mt-1 text-xs">{result.mathSummary}</p>
            {result.benchmarkIds.length > 0 && (
              <p className="mt-1 text-[11px] text-gray-700">
                Sources:{" "}
                {result.benchmarkIds
                  .map(
                    (id) =>
                      `as of ${BENCHMARKS[id].asOfDate}, ${BENCHMARKS[id].sourceName}`
                  )
                  .join("; ")}
              </p>
            )}
          </div>
        ))}
      </div>

      {unverifiedResults.length > 0 && (
        <div className="mt-3 text-xs">
          <span className="font-bold">Not enough verified data: </span>
          {unverifiedResults.map((r) => MODULE_TITLES[r.id]).join(", ")}
        </div>
      )}

      <footer className="mt-6 border-t border-gray-400 pt-2 text-[11px] text-gray-700">
        <p>Educational only — not financial, tax, or investment advice.</p>
        <p>Building Wealth. Securing Legacy.</p>
      </footer>
    </section>
  );
}
