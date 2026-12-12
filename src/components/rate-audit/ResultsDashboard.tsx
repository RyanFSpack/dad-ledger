"use client";

import { useState, type CSSProperties } from "react";
import { CountUp } from "@/components/rate-audit/CountUp";
import { LeakCard } from "@/components/rate-audit/LeakCard";
import { LockedDoorBadges } from "@/components/rate-audit/LockedDoorBadges";
import { createRecheckIcsBlob } from "@/lib/rate-audit/icsGenerator";
import { getStaggerDelaySec } from "@/lib/rate-audit/motion";
import { useInView } from "@/lib/rate-audit/useInView";
import { useReducedMotion } from "@/lib/rate-audit/useReducedMotion";
import type { RankedAuditSummary } from "@/lib/rate-audit/types";

const SHARE_URL = "https://www.dadledger.com/rate-audit";

interface ResultsDashboardProps {
  summary: RankedAuditSummary;
  saveEnabled: boolean;
  onToggleSave: (enabled: boolean) => void;
  onEditAnswers: () => void;
  onEraseAnswers: () => void;
}

export function ResultsDashboard({
  summary,
  saveEnabled,
  onToggleSave,
  onEditAnswers,
  onEraseAnswers,
}: ResultsDashboardProps) {
  const [showOther, setShowOther] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const reducedMotion = useReducedMotion();
  const { ref: headerRef, inView: headerInView } = useInView<HTMLElement>({
    threshold: 0.15,
    once: true,
  });
  const { ref: top3Ref, inView: top3InView } = useInView<HTMLElement>({
    threshold: 0.15,
    once: true,
  });
  const { ref: otherRef, inView: otherInView } = useInView<HTMLElement>({
    threshold: 0.15,
    once: true,
  });
  const { ref: unverifiedRef, inView: unverifiedInView } =
    useInView<HTMLElement>({ threshold: 0.15, once: true });
  const { ref: actionsRef, inView: actionsInView } = useInView<HTMLElement>({
    threshold: 0.15,
    once: true,
  });

  const unverifiedResults = summary.allResults.filter(
    (r) => r.flags.unverifiedBenchmark || r.flags.excludedFromTotals
  );

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleDownloadIcs = () => {
    const blob = createRecheckIcsBlob();
    if (!blob || typeof window === "undefined") {
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bank-of-dad-90-day-recheck.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(SHARE_URL);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2500);
      } catch {
        setCopiedShare(false);
      }
    }
  };

  const headerIn = headerInView || reducedMotion;
  const top3In = top3InView || reducedMotion;
  const otherIn = otherInView || reducedMotion;
  const unverifiedIn = unverifiedInView || reducedMotion;
  const actionsIn = actionsInView || reducedMotion;

  return (
    <div className="space-y-6 print:hidden">
      <header
        ref={headerRef}
        className={`reveal-section rounded-xl border border-[#c8a656]/50 bg-[#262626] p-6 text-center ${
          headerIn ? "in" : ""
        }`}
      >
        <p
          className="text-xs font-semibold tracking-wider text-[#c8a656] uppercase"
          style={{ "--reveal-delay": `${getStaggerDelaySec(0)}s` } as CSSProperties}
        >
          Your Bank of Dad Plan
        </p>
        <h1
          className="mt-2 font-serif text-xl font-bold text-[#f5f5f5]"
          style={{ "--reveal-delay": `${getStaggerDelaySec(1)}s` } as CSSProperties}
        >
          Estimated Annual Leak Range (Top 3)
        </h1>
        <svg
          aria-hidden="true"
          viewBox="0 0 200 8"
          className="mx-auto mt-2 h-2 w-40 overflow-visible"
          fill="none"
          style={{ "--reveal-delay": `${getStaggerDelaySec(1)}s` } as CSSProperties}
        >
          <path
            d="M2 5 C 60 2, 140 2, 198 5"
            pathLength={1}
            stroke="#c8a656"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="headline-underline-path"
          />
        </svg>
        <p
          className="mt-2 font-serif text-3xl font-bold text-[#c8a656] sm:text-4xl"
          style={{ "--reveal-delay": `${getStaggerDelaySec(2)}s` } as CSSProperties}
        >
          <CountUp
            low={summary.headlineRange.low}
            high={summary.headlineRange.high}
            suffix=" / yr"
            active={headerIn}
          />
        </p>
      </header>

      <LockedDoorBadges
        shieldStatus={summary.shieldStatus}
        lockedDoors={summary.lockedDoors}
        openWindows={summary.openWindows}
      />

      <section
        ref={top3Ref}
        aria-label="Top 3 Likely Leaks"
        className={`reveal-section space-y-4 ${top3In ? "in" : ""}`}
      >
        <h2
          className="font-serif text-xl font-bold text-[#c8a656]"
          style={{ "--reveal-delay": `${getStaggerDelaySec(0)}s` } as CSSProperties}
        >
          Top 3 Likely Leaks
        </h2>

        {summary.top3.length === 0 ? (
          <div
            className="rounded-xl border border-[#333333] bg-[#262626] p-5 text-sm text-[#d4d4d4]"
            style={{ "--reveal-delay": `${getStaggerDelaySec(1)}s` } as CSSProperties}
          >
            No verified annual leaks found above $0.
          </div>
        ) : (
          <div
            className="space-y-4"
            style={{ "--reveal-delay": `${getStaggerDelaySec(1)}s` } as CSSProperties}
          >
            {summary.top3.map((result, index) => (
              <div
                key={result.id}
                className="reveal-item"
                style={
                  {
                    "--reveal-delay": `${getStaggerDelaySec(index + 1)}s`,
                  } as CSSProperties
                }
              >
                <LeakCard result={result} rank={index + 1} />
              </div>
            ))}
          </div>
        )}
      </section>

      {summary.remaining.length > 0 && (
        <section
          ref={otherRef}
          className={`reveal-section space-y-3 ${otherIn ? "in" : ""}`}
        >
          <button
            type="button"
            aria-expanded={showOther}
            aria-controls="other-smaller-leaks-panel"
            onClick={() => setShowOther((prev) => !prev)}
            style={{ "--reveal-delay": `${getStaggerDelaySec(0)}s` } as CSSProperties}
            className="min-h-[48px] w-full cursor-pointer rounded-xl border border-[#333333] bg-[#262626] px-5 py-3 text-left text-sm font-semibold text-[#f5f5f5] hover:border-[#c8a656] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
          >
            {showOther
              ? `Hide Other smaller leaks (${summary.remaining.length})`
              : `Other smaller leaks (${summary.remaining.length})`}
          </button>

          {showOther && (
            <div
              id="other-smaller-leaks-panel"
              className="space-y-4"
              style={{ "--reveal-delay": `${getStaggerDelaySec(1)}s` } as CSSProperties}
            >
              {summary.remaining.map((result) => (
                <LeakCard key={result.id} result={result} />
              ))}
            </div>
          )}
        </section>
      )}

      {unverifiedResults.length > 0 && (
        <section
          ref={unverifiedRef}
          aria-label="Modules without verified benchmark data"
          className={`reveal-section space-y-3 ${unverifiedIn ? "in" : ""}`}
        >
          <h2
            className="font-serif text-lg font-bold text-[#d4d4d4]"
            style={{ "--reveal-delay": `${getStaggerDelaySec(0)}s` } as CSSProperties}
          >
            Not enough verified data
          </h2>
          <div
            className="space-y-4"
            style={{ "--reveal-delay": `${getStaggerDelaySec(1)}s` } as CSSProperties}
          >
            {unverifiedResults.map((result) => (
              <LeakCard key={result.id} result={result} />
            ))}
          </div>
        </section>
      )}

      <section
        ref={actionsRef}
        className={`reveal-section space-y-6 ${actionsIn ? "in" : ""}`}
      >
        <div
          className="rounded-xl border border-[#333333] bg-[#262626] p-4"
          style={{ "--reveal-delay": `${getStaggerDelaySec(0)}s` } as CSSProperties}
        >
          <label className="flex min-h-[48px] cursor-pointer items-center gap-3 text-sm font-medium text-[#f5f5f5]">
            <input
              type="checkbox"
              checked={saveEnabled}
              onChange={(e) => onToggleSave(e.target.checked)}
              className="h-5 w-5 accent-[#c8a656]"
            />
            <span>Save answers in this browser (optional)</span>
          </label>
        </div>

        <div
          aria-label="Plan actions"
          role="group"
          className="grid gap-3 sm:grid-cols-2"
          style={{ "--reveal-delay": `${getStaggerDelaySec(1)}s` } as CSSProperties}
        >
          <button
            type="button"
            onClick={handlePrint}
            className="min-h-[48px] min-w-[48px] cursor-pointer rounded-lg bg-[#c8a656] px-5 py-3 text-sm font-bold text-[#1c1c1c] hover:bg-[#d6b66b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
          >
            Print / Save PDF Plan
          </button>

          <button
            type="button"
            onClick={handleDownloadIcs}
            className="min-h-[48px] min-w-[48px] cursor-pointer rounded-lg border border-[#333333] bg-[#262626] px-5 py-3 text-sm font-semibold text-[#f5f5f5] hover:border-[#c8a656] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
          >
            Add 90-Day Recheck (.ics)
          </button>

          <button
            type="button"
            onClick={onEditAnswers}
            className="min-h-[48px] min-w-[48px] cursor-pointer rounded-lg border border-[#333333] bg-[#262626] px-5 py-3 text-sm font-semibold text-[#f5f5f5] hover:border-[#c8a656] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
          >
            Edit Answers
          </button>

          <button
            type="button"
            onClick={onEraseAnswers}
            className="min-h-[48px] min-w-[48px] cursor-pointer rounded-lg border border-[#333333] bg-[#262626] px-5 py-3 text-sm font-semibold text-[#f5f5f5] hover:border-[#c8a656] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
          >
            Erase My Answers
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="min-h-[48px] min-w-[48px] cursor-pointer rounded-lg border border-[#333333] bg-[#262626] px-5 py-3 text-sm font-semibold text-[#f5f5f5] hover:border-[#c8a656] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656] sm:col-span-2"
          >
            {copiedShare
              ? "Copied https://www.dadledger.com/rate-audit"
              : "Share with another dad"}
          </button>
        </div>

        <footer
          className="space-y-2 border-t border-[#333333] pt-4 text-xs leading-relaxed text-[#a3a3a3]"
          style={{ "--reveal-delay": `${getStaggerDelaySec(2)}s` } as CSSProperties}
        >
          <p>
            Educational only — not financial, tax, or investment advice.
          </p>
          <p>
            Got this from a friend? Get the weekly Bank of Dad Brief at{" "}
            <span className="text-[#d4d4d4]">dadledger.com/rate-audit</span>
          </p>
          <p className="font-semibold text-[#c8a656]">
            Building Wealth. Securing Legacy.
          </p>
        </footer>
      </section>
    </div>
  );
}
