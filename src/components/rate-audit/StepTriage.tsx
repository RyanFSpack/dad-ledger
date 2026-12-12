"use client";

import { ChipSelector, type ChipOption } from "@/components/rate-audit/ChipSelector";
import type { TriageItemId } from "@/lib/rate-audit/types";

const TRIAGE_OPTIONS: readonly ChipOption<TriageItemId>[] = [
  { id: "mortgage", label: "Mortgage" },
  { id: "auto", label: "Auto Loan(s)" },
  { id: "credit_cards", label: "Credit Card Balance" },
  { id: "student_loans", label: "Student Loans" },
  { id: "heloc", label: "HELOC" },
  { id: "savings", label: "Cash / Emergency Savings" },
];

interface StepTriageProps {
  stepLabel?: string;
  selected: TriageItemId[];
  onChange: (next: TriageItemId[]) => void;
  onStart: () => void;
  onEraseData: () => void;
}

export function StepTriage({
  stepLabel,
  selected,
  onChange,
  onStart,
  onEraseData,
}: StepTriageProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#c8a656]/60 bg-[#262626] font-serif text-base font-bold text-[#c8a656]"
          >
            DL
          </span>
          <span className="text-xs font-semibold tracking-wider text-[#d4d4d4] uppercase">
            The Dad Ledger
          </span>
        </div>

        <button
          type="button"
          onClick={onEraseData}
          className="min-h-[48px] min-w-[48px] cursor-pointer rounded-lg border border-[#333333] bg-[#262626] px-4 py-2 text-xs font-semibold text-[#d4d4d4] hover:border-[#c8a656] hover:text-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
        >
          Erase Data
        </button>
      </div>

      <div className="inline-flex items-center rounded-full border border-[#333333] bg-[#262626] px-3.5 py-1.5 text-xs font-semibold text-[#c8a656]">
        100% Private: Zero data leaves this browser
      </div>

      <header className="space-y-2">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#c8a656] sm:text-4xl">
          The Bank of Dad Rate &amp; Bill Check
        </h1>
        <p className="text-base text-[#d4d4d4]">
          Find your top 3 household money leaks in 3 minutes—no statements
          required.
        </p>
      </header>

      <div className="rounded-xl border border-[#333333] bg-[#262626] p-5">
        <ChipSelector
          mode="multi"
          eyebrow={stepLabel}
          label="What's on your household counter right now?"
          options={TRIAGE_OPTIONS}
          value={selected}
          onChange={onChange}
        />
      </div>

      <button
        type="button"
        onClick={onStart}
        className="min-h-[48px] w-full cursor-pointer rounded-lg bg-[#c8a656] px-6 py-3.5 text-base font-bold text-[#1c1c1c] transition-colors hover:bg-[#d6b66b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
      >
        Start My 3-Min Check →
      </button>

      <p className="text-xs leading-relaxed text-[#b5b5b5]">
        Educational only — not financial, tax, or investment advice.
      </p>
    </div>
  );
}
