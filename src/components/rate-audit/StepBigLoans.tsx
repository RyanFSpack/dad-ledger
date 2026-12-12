"use client";

import { ChipSelector, type ChipOption } from "@/components/rate-audit/ChipSelector";
import {
  AUTO_APR_BUCKETS,
  AUTO_BALANCE_BUCKETS,
  HELOC_BALANCE_BUCKETS,
  HELOC_RATE_BUCKETS,
  MORTGAGE_BALANCE_BUCKETS,
  MORTGAGE_RATE_BUCKETS,
  STUDENT_LOAN_APR_BUCKETS,
  STUDENT_LOAN_BALANCE_BUCKETS,
} from "@/data/buckets";
import type {
  AutoAprBucketId,
  AutoBalanceBucketId,
  AutoLoanInput,
  HelocBalanceBucketId,
  HelocInput,
  HelocRateBucketId,
  MortgageBalanceBucketId,
  MortgageInput,
  MortgageRateBucketId,
  StudentLoanAprBucketId,
  StudentLoanBalanceBucketId,
  StudentLoanInput,
  StudentLoanTypeId,
} from "@/lib/rate-audit/types";

const MORTGAGE_BALANCE_OPTIONS: ChipOption<MortgageBalanceBucketId>[] =
  Object.values(MORTGAGE_BALANCE_BUCKETS).map((b) => ({
    id: b.id,
    label: b.label,
  }));

const MORTGAGE_RATE_OPTIONS: ChipOption<MortgageRateBucketId>[] =
  Object.values(MORTGAGE_RATE_BUCKETS).map((b) => ({
    id: b.id,
    label: b.label,
  }));

const AUTO_BALANCE_OPTIONS: ChipOption<AutoBalanceBucketId>[] = Object.values(
  AUTO_BALANCE_BUCKETS
).map((b) => ({ id: b.id, label: b.label }));

const AUTO_APR_OPTIONS: ChipOption<AutoAprBucketId>[] = Object.values(
  AUTO_APR_BUCKETS
).map((b) => ({ id: b.id, label: b.label }));

const HELOC_BALANCE_OPTIONS: ChipOption<HelocBalanceBucketId>[] = Object.values(
  HELOC_BALANCE_BUCKETS
).map((b) => ({ id: b.id, label: b.label }));

const HELOC_RATE_OPTIONS: ChipOption<HelocRateBucketId>[] = Object.values(
  HELOC_RATE_BUCKETS
).map((b) => ({ id: b.id, label: b.label }));

const STUDENT_BALANCE_OPTIONS: ChipOption<StudentLoanBalanceBucketId>[] =
  Object.values(STUDENT_LOAN_BALANCE_BUCKETS).map((b) => ({
    id: b.id,
    label: b.label,
  }));

const STUDENT_TYPE_OPTIONS: readonly ChipOption<StudentLoanTypeId>[] = [
  { id: "federal", label: "Federal" },
  { id: "private", label: "Private" },
  { id: "both_or_not_sure", label: "Both / Not sure" },
];

const STUDENT_APR_OPTIONS: ChipOption<StudentLoanAprBucketId>[] = Object.values(
  STUDENT_LOAN_APR_BUCKETS
).map((b) => ({ id: b.id, label: b.label }));

interface StepBigLoansProps {
  stepLabel?: string;
  showMortgage: boolean;
  showAuto: boolean;
  showHeloc: boolean;
  showStudentLoans: boolean;
  mortgage: MortgageInput;
  auto: AutoLoanInput;
  heloc: HelocInput;
  studentLoans: StudentLoanInput;
  onChangeMortgage: (next: MortgageInput) => void;
  onChangeAuto: (next: AutoLoanInput) => void;
  onChangeHeloc: (next: HelocInput) => void;
  onChangeStudentLoans: (next: StudentLoanInput) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepBigLoans({
  stepLabel,
  showMortgage,
  showAuto,
  showHeloc,
  showStudentLoans,
  mortgage,
  auto,
  heloc,
  studentLoans,
  onChangeMortgage,
  onChangeAuto,
  onChangeHeloc,
  onChangeStudentLoans,
  onBack,
  onNext,
}: StepBigLoansProps) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-2xl font-bold text-[#c8a656]">
          Big Loans
        </h1>
      </header>

      {showMortgage && (
        <section className="space-y-5 rounded-xl border border-[#333333] bg-[#262626] p-5">
          <h2 className="font-serif text-lg font-bold text-[#f5f5f5]">
            Mortgage
          </h2>
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Remaining balance"
            options={MORTGAGE_BALANCE_OPTIONS}
            value={mortgage.balanceBucket}
            onChange={(balanceBucket) =>
              onChangeMortgage({ ...mortgage, balanceBucket })
            }
          />
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Rough rate"
            options={MORTGAGE_RATE_OPTIONS}
            value={mortgage.rateBucket}
            onChange={(rateBucket) =>
              onChangeMortgage({ ...mortgage, rateBucket })
            }
          />
        </section>
      )}

      {showAuto && (
        <section className="space-y-5 rounded-xl border border-[#333333] bg-[#262626] p-5">
          <h2 className="font-serif text-lg font-bold text-[#f5f5f5]">
            Auto Loans
          </h2>
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Total financed balance"
            options={AUTO_BALANCE_OPTIONS}
            value={auto.balanceBucket}
            onChange={(balanceBucket) =>
              onChangeAuto({ ...auto, balanceBucket })
            }
          />
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Rough APR"
            options={AUTO_APR_OPTIONS}
            value={auto.aprBucket}
            onChange={(aprBucket) => onChangeAuto({ ...auto, aprBucket })}
          />
        </section>
      )}

      {showHeloc && (
        <section className="space-y-5 rounded-xl border border-[#333333] bg-[#262626] p-5">
          <h2 className="font-serif text-lg font-bold text-[#f5f5f5]">HELOC</h2>
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Drawn balance"
            options={HELOC_BALANCE_OPTIONS}
            value={heloc.balanceBucket}
            onChange={(balanceBucket) =>
              onChangeHeloc({ ...heloc, balanceBucket })
            }
          />
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Rough rate"
            options={HELOC_RATE_OPTIONS}
            value={heloc.rateBucket}
            onChange={(rateBucket) => onChangeHeloc({ ...heloc, rateBucket })}
          />
        </section>
      )}

      {showStudentLoans && (
        <section className="space-y-5 rounded-xl border border-[#333333] bg-[#262626] p-5">
          <h2 className="font-serif text-lg font-bold text-[#f5f5f5]">
            Student Loans
          </h2>
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Balance"
            options={STUDENT_BALANCE_OPTIONS}
            value={studentLoans.balanceBucket}
            onChange={(balanceBucket) =>
              onChangeStudentLoans({ ...studentLoans, balanceBucket })
            }
          />
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Type"
            options={STUDENT_TYPE_OPTIONS}
            value={studentLoans.loanType}
            onChange={(loanType) =>
              onChangeStudentLoans({ ...studentLoans, loanType })
            }
          />
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Rough APR"
            options={STUDENT_APR_OPTIONS}
            value={studentLoans.aprBucket}
            onChange={(aprBucket) =>
              onChangeStudentLoans({ ...studentLoans, aprBucket })
            }
          />
        </section>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] min-w-[48px] flex-1 cursor-pointer rounded-lg border border-[#333333] bg-[#262626] px-5 py-3 text-base font-semibold text-[#f5f5f5] hover:border-[#c8a656] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="min-h-[48px] min-w-[48px] flex-[2] cursor-pointer rounded-lg bg-[#c8a656] px-6 py-3 text-base font-bold text-[#1c1c1c] hover:bg-[#d6b66b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
