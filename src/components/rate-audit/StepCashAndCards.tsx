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
  savings: Partial<SavingsInput>;
  creditCards: Partial<CreditCardInput>;
  onChangeSavings: (next: Partial<SavingsInput>) => void;
  onChangeCreditCards: (next: Partial<CreditCardInput>) => void;
  onQuestionSelect?: (questionKey: string) => void;
}

export function StepCashAndCards({
  stepLabel,
  showSavings,
  showCreditCards,
  savings,
  creditCards,
  onChangeSavings,
  onChangeCreditCards,
  onQuestionSelect,
}: StepCashAndCardsProps) {
  return (
    <div className="space-y-6">
      <header>
        <h1
          tabIndex={-1}
          className="font-serif text-2xl font-bold text-[#c8a656] outline-none"
        >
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
            onChange={(balanceBucket) => {
              onChangeSavings({ ...savings, balanceBucket });
              onQuestionSelect?.("savings.balance");
            }}
          />
          <ChipSelector
            mode="single"
            eyebrow={stepLabel}
            label="Where it sits"
            options={SAVINGS_LOCATION_OPTIONS}
            value={savings.location}
            onChange={(location) => {
              onChangeSavings({ ...savings, location });
              onQuestionSelect?.("savings.location");
            }}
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
            onChange={(balanceBucket) => {
              onChangeCreditCards({ ...creditCards, balanceBucket });
              onQuestionSelect?.("cc.balance");
            }}
          />
          {creditCards.balanceBucket !== undefined &&
            creditCards.balanceBucket !== "0" && (
              <ChipSelector
                mode="single"
                eyebrow={stepLabel}
                label="Rough APR"
                options={CC_APR_OPTIONS}
                value={creditCards.aprBucket}
                onChange={(aprBucket) => {
                  onChangeCreditCards({ ...creditCards, aprBucket });
                  onQuestionSelect?.("cc.apr");
                }}
              />
            )}
        </section>
      )}
    </div>
  );
}
