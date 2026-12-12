"use client";

import type { Ref } from "react";
import { CountUp } from "@/components/rate-audit/CountUp";
import type { NumericRange } from "@/lib/rate-audit/types";

interface StickyProgressHeaderProps {
  currentStep: number;
  totalSteps: number;
  stepTitle: string;
  isComplete?: boolean;
  showLeakPill: boolean;
  estimatedRange: NumericRange;
  onEraseData: () => void;
  headerRef?: Ref<HTMLElement>;
}

export function StickyProgressHeader({
  currentStep,
  totalSteps,
  stepTitle,
  isComplete = false,
  showLeakPill,
  estimatedRange,
  onEraseData,
  headerRef,
}: StickyProgressHeaderProps) {
  const safeTotal = Math.max(1, totalSteps);
  const progressPercent = isComplete
    ? 100
    : Math.min(100, Math.max(0, Math.round((currentStep / safeTotal) * 100)));

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 border-b border-[#333333] bg-[#1c1c1c]/95 backdrop-blur print:hidden"
    >
      <div className="mx-auto max-w-2xl px-4 py-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#c8a656]/60 bg-[#262626] font-serif text-xs font-bold text-[#c8a656]"
            >
              DL
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wide text-[#c8a656] uppercase">
                {isComplete ? "Plan Ready" : `Step ${currentStep} of ${safeTotal}`}
              </p>
              <p className="truncate text-sm font-semibold text-[#f5f5f5]">
                {stepTitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onEraseData}
            className="min-h-[44px] min-w-[44px] shrink-0 cursor-pointer rounded-lg border border-[#333333] bg-[#262626] px-3 py-1.5 text-xs font-semibold text-[#d4d4d4] hover:border-[#c8a656] hover:text-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
          >
            Erase Data
          </button>
        </div>

        <div
          aria-hidden="true"
          className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#262626]"
        >
          <div
            className="progress-bar-fill h-full rounded-full bg-[#c8a656]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {showLeakPill && (
          <div className="mt-1.5 flex h-9 items-center justify-between gap-2 rounded-full border border-[#333333] bg-[#262626] px-3 text-xs whitespace-nowrap">
            <span className="truncate font-medium text-[#d4d4d4]">
              Est. Leaks Found So Far
            </span>
            <span className="shrink-0 font-bold text-[#c8a656]">
              <CountUp
                low={estimatedRange.low}
                high={estimatedRange.high}
                suffix=" / yr"
                active
              />
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
