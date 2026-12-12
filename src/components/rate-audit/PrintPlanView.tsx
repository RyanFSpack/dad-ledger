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
    <section
      aria-label="Kitchen-Table Action Plan"
      className="print-plan-view hidden bg-white p-4 text-black print:block"
    >
      <header className="border-b border-black pb-2">
        <p className="text-[10px] font-bold tracking-wider uppercase">
          The Dad Ledger · Building Wealth. Securing Legacy.
        </p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-serif text-xl font-bold">
            The Bank of Dad Rate &amp; Bill Check — Kitchen-Table Action Plan
          </h1>
        </div>
        <p className="mt-1 text-sm font-bold">
          Estimated Annual Leak Range (Top 3):{" "}
          {formatUsdRange(summary.headlineRange.low, summary.headlineRange.high)}{" "}
          / yr
        </p>
      </header>

      {(summary.lockedDoors.length > 0 || summary.openWindows.length > 0) && (
        <div className="mt-2 space-y-0.5 border-b border-gray-400 pb-2 text-[11px]">
          {summary.lockedDoors.length > 0 && (
            <p>
              <span className="font-bold">Locked Door Verified — Keep It: </span>
              {summary.lockedDoors.map((id) => MODULE_TITLES[id]).join(", ")}
            </p>
          )}
          {summary.openWindows.length > 0 && (
            <p>
              <span className="font-bold">Open Window: </span>
              {summary.openWindows.map((id) => MODULE_TITLES[id]).join(", ")}
            </p>
          )}
        </div>
      )}

      <div className="mt-2.5 space-y-2">
        <h2 className="font-serif text-sm font-bold uppercase tracking-wide">
          Top 3 Likely Leaks
        </h2>
        {summary.top3.length === 0 ? (
          <p className="text-xs">No verified annual leaks found above $0.</p>
        ) : (
          summary.top3.map((result, idx) => {
            const isUnverified = Boolean(
              result.flags.unverifiedBenchmark || result.flags.excludedFromTotals
            );
            return (
              <div
                key={result.id}
                className="print-leak-card border border-gray-500 p-2.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-bold">
                    {idx + 1}. {MODULE_TITLES[result.id]}{" "}
                    <span className="font-normal">
                      (
                      {result.category === "rate_math"
                        ? "Rate-Math"
                        : "Spend-Gap Audit"}
                      )
                    </span>
                  </p>
                  <p className="text-xs font-bold">
                    {isUnverified
                      ? "Not enough verified data"
                      : `${formatUsdRange(result.low, result.high)} / yr`}
                  </p>
                </div>
                {!isUnverified && (
                  <p className="mt-1 text-[11px] leading-snug">
                    {result.mathSummary}
                  </p>
                )}
                {result.benchmarkIds.length > 0 && (
                  <p className="mt-1 text-[10px] leading-tight">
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
            );
          })
        )}
      </div>

      {unverifiedResults.length > 0 && (
        <div className="mt-2 text-[11px]">
          <span className="font-bold">Not enough verified data: </span>
          {unverifiedResults.map((r) => MODULE_TITLES[r.id]).join(", ")}
        </div>
      )}

      <footer className="mt-3 border-t border-gray-400 pt-1.5 text-[10px] leading-snug">
        <p>Educational only — not financial, tax, or investment advice.</p>
        <p>
          Got this from a friend? Get the weekly Bank of Dad Brief at
          dadledger.com/rate-audit
        </p>
        <p className="font-bold">Building Wealth. Securing Legacy.</p>
      </footer>
    </section>
  );
}
