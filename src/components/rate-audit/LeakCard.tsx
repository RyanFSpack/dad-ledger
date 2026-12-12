"use client";

import { useId, useState } from "react";
import { CountUp } from "@/components/rate-audit/CountUp";
import { ACTION_PLANS } from "@/data/actionPlans";
import { BENCHMARKS } from "@/data/benchmarks";
import type { LeakModuleId, LeakResult } from "@/lib/rate-audit/types";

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

interface LeakCardProps {
  result: LeakResult;
  rank?: number;
}

export function LeakCard({ result, rank }: LeakCardProps) {
  const [showMath, setShowMath] = useState(false);
  const [showPlan, setShowPlan] = useState(false);
  const baseId = useId();
  const mathPanelId = `${baseId}-math`;
  const planPanelId = `${baseId}-plan`;

  const isUnverified = Boolean(
    result.flags.unverifiedBenchmark || result.flags.excludedFromTotals
  );
  const actionPlan = ACTION_PLANS[result.id];

  return (
    <article className="rounded-xl border border-[#333333] bg-[#262626] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {rank !== undefined && (
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#c8a656] text-xs font-bold text-[#1c1c1c]">
                {rank}
              </span>
            )}
            <h3 className="font-serif text-lg font-bold text-[#f5f5f5]">
              {MODULE_TITLES[result.id]}
            </h3>
            <span className="rounded-full border border-[#333333] bg-[#1c1c1c] px-2.5 py-0.5 text-xs font-semibold text-[#d4d4d4]">
              {result.category === "rate_math"
                ? "Rate-Math"
                : "Spend-Gap Audit"}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {result.flags.locked_door && (
              <span className="rounded-md border border-emerald-700/60 bg-emerald-950/60 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                Locked Door Verified — Keep It
              </span>
            )}
            {result.flags.worthALook && (
              <span className="rounded-md border border-[#c8a656]/60 bg-[#c8a656]/15 px-2.5 py-1 text-xs font-semibold text-[#f3d999]">
                Worth a look
              </span>
            )}
            {result.flags.priority_risk_alert && (
              <span className="rounded-md border border-[#c8a656]/60 bg-[#c8a656]/15 px-2.5 py-1 text-xs font-semibold text-[#f3d999]">
                Priority Risk Alert
              </span>
            )}
            {result.flags.federalProtectionWarning && (
              <span className="rounded-md border border-sky-700/60 bg-sky-950/60 px-2.5 py-1 text-xs font-semibold text-sky-200">
                Federal Protection Shield
              </span>
            )}
          </div>
        </div>

        <div className="text-right">
          {isUnverified ? (
            <p className="text-sm font-semibold text-[#d4d4d4]">
              Not enough verified data
            </p>
          ) : (
            <p className="font-serif text-xl font-bold text-[#c8a656]">
              <CountUp
                low={result.low}
                high={result.high}
                suffix=" / yr"
                unverified={isUnverified}
              />
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          aria-expanded={showMath}
          aria-controls={mathPanelId}
          onClick={() => setShowMath((prev) => !prev)}
          className="min-h-[48px] min-w-[48px] cursor-pointer rounded-lg border border-[#333333] bg-[#1c1c1c] px-4 py-2 text-sm font-semibold text-[#f5f5f5] hover:border-[#c8a656] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
        >
          {showMath ? "Hide Math & Sources" : "Show Math & Sources"}
        </button>

        {!isUnverified && (
          <button
            type="button"
            aria-expanded={showPlan}
            aria-controls={planPanelId}
            onClick={() => setShowPlan((prev) => !prev)}
            className="min-h-[48px] min-w-[48px] cursor-pointer rounded-lg border border-[#333333] bg-[#1c1c1c] px-4 py-2 text-sm font-semibold text-[#f5f5f5] hover:border-[#c8a656] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
          >
            {showPlan ? "Hide 15-Minute Action Plan" : "15-Minute Action Plan"}
          </button>
        )}
      </div>

      {showMath && (
        <div
          id={mathPanelId}
          className="mt-4 space-y-3 rounded-lg border border-[#333333] bg-[#1c1c1c] p-4 text-sm text-[#d4d4d4]"
        >
          {isUnverified ? (
            <p>Not enough verified data</p>
          ) : (
            <>
              <p>{result.mathSummary}</p>
              {result.extraNotes && result.extraNotes.length > 0 && (
                <ul className="list-disc space-y-1 pl-5 text-xs text-[#b5b5b5]">
                  {result.extraNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              )}
            </>
          )}

          {result.benchmarkIds.length > 0 && (
            <div className="border-t border-[#333333] pt-3">
              <p className="text-xs font-semibold tracking-wide text-[#c8a656] uppercase">
                Sources
              </p>
              <ul className="mt-1.5 space-y-1 text-xs text-[#d4d4d4]">
                {result.benchmarkIds.map((benchId) => {
                  const bench = BENCHMARKS[benchId];
                  return (
                    <li key={benchId}>
                      {bench.label} — as of {bench.asOfDate},{" "}
                      <a
                        href={bench.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-[#c8a656]/60 underline-offset-2 hover:text-[#c8a656]"
                      >
                        {bench.sourceName}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {showPlan && !isUnverified && (
        <div
          id={planPanelId}
          className="mt-4 space-y-3 rounded-lg border border-[#333333] bg-[#1c1c1c] p-4 text-sm text-[#d4d4d4]"
        >
          <p className="text-xs font-semibold tracking-wide text-[#c8a656] uppercase">
            15-Minute Action Plan
          </p>
          <div>
            <p className="text-xs font-semibold text-[#f5f5f5]">What to check</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-xs">
              {actionPlan.whatToCheck.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#f5f5f5]">Call script</p>
            <p className="mt-1 text-xs">{actionPlan.callScript}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#f5f5f5]">
              What good looks like
            </p>
            <p className="mt-1 text-xs">{actionPlan.whatGoodLooksLike}</p>
          </div>
        </div>
      )}
    </article>
  );
}
