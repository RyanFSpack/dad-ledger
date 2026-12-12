"use client";

import { ChipSelector, type ChipOption } from "@/components/rate-audit/ChipSelector";
import {
  INSURANCE_MONTHLY_BUCKETS,
  INTERNET_MONTHLY_BUCKETS,
  SUBSCRIPTION_CUT_COUNTS,
  WIRELESS_MONTHLY_BUCKETS,
} from "@/data/buckets";
import type {
  InsuranceInput,
  InsuranceMonthlyBucketId,
  InsuranceShoppedBucketId,
  InternetMonthlyBucketId,
  SubscriptionCountBucketId,
  SubscriptionsInput,
  WirelessInternetInput,
  WirelessLinesBucketId,
  WirelessMonthlyBucketId,
} from "@/lib/rate-audit/types";

const INSURANCE_SHOPPED_OPTIONS: readonly ChipOption<InsuranceShoppedBucketId>[] =
  [
    { id: "under_1", label: "<1 yr" },
    { id: "1_2", label: "1–2 yrs" },
    { id: "3_4", label: "3–4 yrs" },
    { id: "5_plus", label: "5+ yrs / Never" },
  ];

const INSURANCE_MONTHLY_OPTIONS: ChipOption<InsuranceMonthlyBucketId>[] =
  Object.values(INSURANCE_MONTHLY_BUCKETS).map((b) => ({
    id: b.id,
    label: b.label,
  }));

const WIRELESS_LINES_OPTIONS: readonly ChipOption<WirelessLinesBucketId>[] = [
  { id: "1", label: "1" },
  { id: "2", label: "2" },
  { id: "3", label: "3" },
  { id: "4_plus", label: "4+" },
];

const WIRELESS_MONTHLY_OPTIONS: ChipOption<WirelessMonthlyBucketId>[] =
  Object.values(WIRELESS_MONTHLY_BUCKETS).map((b) => ({
    id: b.id,
    label: b.label,
  }));

const INTERNET_MONTHLY_OPTIONS: ChipOption<InternetMonthlyBucketId>[] =
  Object.values(INTERNET_MONTHLY_BUCKETS).map((b) => ({
    id: b.id,
    label: b.label,
  }));

const SUBSCRIPTION_OPTIONS: ChipOption<SubscriptionCountBucketId>[] = (
  Object.keys(SUBSCRIPTION_CUT_COUNTS) as SubscriptionCountBucketId[]
).map((id) => ({
  id,
  label: SUBSCRIPTION_CUT_COUNTS[id].label,
}));

interface StepMonthlyBillsProps {
  stepLabel?: string;
  insurance: InsuranceInput;
  wirelessInternet: WirelessInternetInput;
  subscriptions: SubscriptionsInput;
  onChangeInsurance: (next: InsuranceInput) => void;
  onChangeWirelessInternet: (next: WirelessInternetInput) => void;
  onChangeSubscriptions: (next: SubscriptionsInput) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepMonthlyBills({
  stepLabel,
  insurance,
  wirelessInternet,
  subscriptions,
  onChangeInsurance,
  onChangeWirelessInternet,
  onChangeSubscriptions,
  onBack,
  onNext,
}: StepMonthlyBillsProps) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-2xl font-bold text-[#c8a656]">
          Monthly Bills &amp; Loyalty Tax
        </h1>
      </header>

      <section className="space-y-5 rounded-xl border border-[#333333] bg-[#262626] p-5">
        <h2 className="font-serif text-lg font-bold text-[#f5f5f5]">
          Insurance
        </h2>
        <ChipSelector
          mode="single"
          eyebrow={stepLabel}
          label="Years since shopped"
          options={INSURANCE_SHOPPED_OPTIONS}
          value={insurance.yearsSinceShopped}
          onChange={(yearsSinceShopped) =>
            onChangeInsurance({ ...insurance, yearsSinceShopped })
          }
        />
        <ChipSelector
          mode="single"
          eyebrow={stepLabel}
          label="Monthly spend"
          options={INSURANCE_MONTHLY_OPTIONS}
          value={insurance.monthlySpendBucket}
          onChange={(monthlySpendBucket) =>
            onChangeInsurance({ ...insurance, monthlySpendBucket })
          }
        />
      </section>

      <section className="space-y-5 rounded-xl border border-[#333333] bg-[#262626] p-5">
        <h2 className="font-serif text-lg font-bold text-[#f5f5f5]">
          Phone &amp; Internet
        </h2>
        <ChipSelector
          mode="single"
          eyebrow={stepLabel}
          label="Lines"
          options={WIRELESS_LINES_OPTIONS}
          value={wirelessInternet.lines}
          onChange={(lines) =>
            onChangeWirelessInternet({ ...wirelessInternet, lines })
          }
        />
        <ChipSelector
          mode="single"
          eyebrow={stepLabel}
          label="Monthly Cell"
          options={WIRELESS_MONTHLY_OPTIONS}
          value={wirelessInternet.cellMonthlyBucket}
          onChange={(cellMonthlyBucket) =>
            onChangeWirelessInternet({ ...wirelessInternet, cellMonthlyBucket })
          }
        />
        <ChipSelector
          mode="single"
          eyebrow={stepLabel}
          label="Monthly Internet"
          options={INTERNET_MONTHLY_OPTIONS}
          value={wirelessInternet.internetMonthlyBucket}
          onChange={(internetMonthlyBucket) =>
            onChangeWirelessInternet({
              ...wirelessInternet,
              internetMonthlyBucket,
            })
          }
        />
      </section>

      <section className="space-y-5 rounded-xl border border-[#333333] bg-[#262626] p-5">
        <h2 className="font-serif text-lg font-bold text-[#f5f5f5]">
          Subscriptions
        </h2>
        <ChipSelector
          mode="single"
          eyebrow={stepLabel}
          label="Rough count of recurring services"
          options={SUBSCRIPTION_OPTIONS}
          value={subscriptions.countBucket}
          onChange={(countBucket) => onChangeSubscriptions({ countBucket })}
        />
      </section>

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
          See Your Bank of Dad Plan →
        </button>
      </div>
    </div>
  );
}
