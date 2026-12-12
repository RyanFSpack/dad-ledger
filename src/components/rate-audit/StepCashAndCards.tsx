"use client";

import { ChipSelector, type ChipOption } from "@/components/rate-audit/ChipSelector";
import {
  CREDIT_CARD_APR_BUCKETS,
  CREDIT_CARD_BALANCE_BUCKETS,
  SAVINGS_BALANCE_BUCKETS,
  SAVINGS_LOCATION_LABELS,
} from "@/data/buckets";
import type {
  CreditCardAprBucketId,
  CreditCardBalanceBucketId,
  CreditCardInput,
  SavingsBalanceBucketId,
  SavingsInput,
  SavingsLocationId,
} from "@/lib/rate-audit/types";

const SAVINGS_BALANCE_OPTIONS: ChipOption<SavingsBalanceBucketId>[] =
  Object.values(SAVINGS_BALANCE_BUCKETS).map((b) => ({
    id: b.id,
    label: b.label,
  }));

const SAVINGS_LOCATION_OPTIONS: ChipOption<SavingsLocationId>[] = (
  Object.keys(SAVINGS_LOCATION_LABELS) as SavingsLocationId[]
).map((id) => ({
  id,
  label: SAVINGS_LOCATION_LABELS[id],
}));

const CC_BALANCE_OPTIONS: ChipOption<CreditCardBalanceBucketId>[] =
  Object.values(CREDIT_CARD_BALANCE_BUCKETS).map((b) => ({
    id: b.id,
    label: b.label,
  }));

const CC_APR_OPTIONS: ChipOption<CreditCardAprBucketId>[] = Object.values(
  CREDIT_CARD_APR_BUCKETS
).map((b) => ({
  id: b.id,
  label: b.label,
}));

interface StepCashAndCardsProps {
  stepLabel?: string;
  showSavings: boolean;
  showCreditCards: boolean;
  savings: SavingsInput;
  creditCards: CreditCardInput;
  onChangeSavings: (next: SavingsInput) => void;
  onChangeCreditCards: (next: CreditCardInput) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepCashAndCards({
  stepLabel,
  showSavings,
  showCreditCards,
  savings,
  creditCards,
  onChangeSavings,
  onChangeCreditCards,
  onBack,
  onNext,
}: StepCashAndCardsProps) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-2xl font-bold text-[#c8a656]">
          Cash &amp; Credit Cards
        </h1>
      </header>

      {showSavings && (
        <section className="space-y-5 rounded-xl border border-[#333333] bg-[#262626] p-5">
          <h2 className="font-serif text-lg font-bold text-[#f5f5f5]">
            Cash / Emergency Savings
          </h2>
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Balance"
            options={SAVINGS_BALANCE_OPTIONS}
            value={savings.balanceBucket}
            onChange={(balanceBucket) =>
              onChangeSavings({ ...savings, balanceBucket })
            }
          />
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Where it sits"
            options={SAVINGS_LOCATION_OPTIONS}
            value={savings.location}
            onChange={(location) => onChangeSavings({ ...savings, location })}
          />
        </section>
      )}

      {showCreditCards && (
        <section className="space-y-5 rounded-xl border border-[#333333] bg-[#262626] p-5">
          <h2 className="font-serif text-lg font-bold text-[#f5f5f5]">
            Credit Cards
          </h2>
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Carried monthly balance"
            options={CC_BALANCE_OPTIONS}
            value={creditCards.balanceBucket}
            onChange={(balanceBucket) =>
              onChangeCreditCards({ ...creditCards, balanceBucket })
            }
          />
          {creditCards.balanceBucket !== "0" && (
            <ChipSelector
              mode="single"
              eyebrow={stepLabel}
              label="Rough APR"
              options={CC_APR_OPTIONS}
              value={creditCards.aprBucket}
              onChange={(aprBucket) =>
                onChangeCreditCards({ ...creditCards, aprBucket })
              }
            />
          )}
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
