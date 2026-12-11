import type {
  AutoAprBucketId,
  AutoBalanceBucketId,
  BucketDefinition,
  CreditCardAprBucketId,
  CreditCardBalanceBucketId,
  HelocBalanceBucketId,
  HelocRateBucketId,
  InsuranceMonthlyBucketId,
  InsuranceShoppedBucketId,
  InternetMonthlyBucketId,
  MortgageBalanceBucketId,
  MortgageRateBucketId,
  NumericRange,
  SavingsBalanceBucketId,
  SavingsLocationId,
  StudentLoanAprBucketId,
  StudentLoanBalanceBucketId,
  SubscriptionCountBucketId,
  WirelessLinesBucketId,
  WirelessMonthlyBucketId,
} from "@/lib/rate-audit/types";

export const SAVINGS_BALANCE_BUCKETS: Record<
  SavingsBalanceBucketId,
  BucketDefinition<SavingsBalanceBucketId>
> = {
  under_2k: { id: "under_2k", label: "<$2k", range: { low: 500, high: 2000 } },
  "2k_5k": { id: "2k_5k", label: "$2k–$5k", range: { low: 2000, high: 5000 } },
  "5k_15k": {
    id: "5k_15k",
    label: "$5k–$15k",
    range: { low: 5000, high: 15000 },
  },
  "15k_30k": {
    id: "15k_30k",
    label: "$15k–$30k",
    range: { low: 15000, high: 30000 },
  },
  "30k_60k": {
    id: "30k_60k",
    label: "$30k–$60k",
    range: { low: 30000, high: 60000 },
  },
  "60k_plus": {
    id: "60k_plus",
    label: "$60k+",
    range: { low: 60000, high: 80000 },
    isOpenEndedTop: true,
    notes: "Conservative cap [$60,000, $80,000] for open-ended top bucket.",
  },
};

export const SAVINGS_LOCATION_LABELS: Record<SavingsLocationId, string> = {
  big_bank: "Big national / local bank",
  hysa: "High-yield online bank",
  mix: "Mix of both",
  not_sure: "Not sure",
};

export const CREDIT_CARD_BALANCE_BUCKETS: Record<
  CreditCardBalanceBucketId,
  BucketDefinition<CreditCardBalanceBucketId>
> = {
  "0": {
    id: "0",
    label: "$0 / Paid in full",
    range: { low: 0, high: 0 },
  },
  "1k_3k": {
    id: "1k_3k",
    label: "$1k–$3k",
    range: { low: 1000, high: 3000 },
  },
  "3k_7k": {
    id: "3k_7k",
    label: "$3k–$7k",
    range: { low: 3000, high: 7000 },
  },
  "7k_15k": {
    id: "7k_15k",
    label: "$7k–$15k",
    range: { low: 7000, high: 15000 },
  },
  "15k_25k": {
    id: "15k_25k",
    label: "$15k–$25k",
    range: { low: 15000, high: 25000 },
  },
  "25k_plus": {
    id: "25k_plus",
    label: "$25k+",
    range: { low: 25000, high: 35000 },
    isOpenEndedTop: true,
    notes: "Conservative cap [$25,000, $35,000] for open-ended top bucket.",
  },
};

export const CREDIT_CARD_APR_BUCKETS: Record<
  CreditCardAprBucketId,
  BucketDefinition<CreditCardAprBucketId>
> = {
  under_18: {
    id: "under_18",
    label: "<18%",
    range: { low: 0.14, high: 0.18 },
  },
  "18_22": { id: "18_22", label: "18–22%", range: { low: 0.18, high: 0.22 } },
  "22_26": { id: "22_26", label: "22–26%", range: { low: 0.22, high: 0.26 } },
  "26_plus": {
    id: "26_plus",
    label: "26%+",
    range: { low: 0.26, high: 0.3 },
    isOpenEndedTop: true,
    notes: "Conservative cap [26%, 30%] for open-ended top APR bucket.",
  },
  not_sure: {
    id: "not_sure",
    label: "Not sure",
    range: null,
    isFallback: true,
    notes: "Falls back to Fed G.19 national average credit card APR.",
  },
};

export const MORTGAGE_BALANCE_BUCKETS: Record<
  MortgageBalanceBucketId,
  BucketDefinition<MortgageBalanceBucketId>
> = {
  under_150k: {
    id: "under_150k",
    label: "<$150k",
    range: { low: 75000, high: 150000 },
  },
  "150k_300k": {
    id: "150k_300k",
    label: "$150k–$300k",
    range: { low: 150000, high: 300000 },
  },
  "300k_500k": {
    id: "300k_500k",
    label: "$300k–$500k",
    range: { low: 300000, high: 500000 },
  },
  "500k_750k": {
    id: "500k_750k",
    label: "$500k–$750k",
    range: { low: 500000, high: 750000 },
  },
  "750k_plus": {
    id: "750k_plus",
    label: "$750k+",
    range: { low: 750000, high: 1000000 },
    isOpenEndedTop: true,
    notes: "Conservative cap [$750,000, $1,000,000] for open-ended top bucket.",
  },
};

export const MORTGAGE_RATE_BUCKETS: Record<
  MortgageRateBucketId,
  BucketDefinition<MortgageRateBucketId>
> = {
  under_4_5: {
    id: "under_4_5",
    label: "<4.5%",
    range: { low: 0.03, high: 0.045 },
  },
  "4_5_5_9": {
    id: "4_5_5_9",
    label: "4.5–5.9%",
    range: { low: 0.045, high: 0.059 },
  },
  "6_0_6_9": {
    id: "6_0_6_9",
    label: "6.0–6.9%",
    range: { low: 0.06, high: 0.069 },
  },
  "7_0_7_75": {
    id: "7_0_7_75",
    label: "7.0–7.75%",
    range: { low: 0.07, high: 0.0775 },
  },
  "7_75_plus": {
    id: "7_75_plus",
    label: "7.75%+",
    range: { low: 0.0775, high: 0.0875 },
    isOpenEndedTop: true,
    notes: "Conservative cap [7.75%, 8.75%] for open-ended top rate bucket.",
  },
  arm_or_not_sure: {
    id: "arm_or_not_sure",
    label: "ARM / Not sure",
    range: null,
    isFallback: true,
    notes: "Triggers Priority Risk Alert with no invented dollar figure.",
  },
};

export const AUTO_BALANCE_BUCKETS: Record<
  AutoBalanceBucketId,
  BucketDefinition<AutoBalanceBucketId>
> = {
  under_10k: {
    id: "under_10k",
    label: "<$10k",
    range: { low: 4000, high: 10000 },
  },
  "10k_20k": {
    id: "10k_20k",
    label: "$10k–$20k",
    range: { low: 10000, high: 20000 },
  },
  "20k_35k": {
    id: "20k_35k",
    label: "$20k–$35k",
    range: { low: 20000, high: 35000 },
  },
  "35k_50k": {
    id: "35k_50k",
    label: "$35k–$50k",
    range: { low: 35000, high: 50000 },
  },
  "50k_plus": {
    id: "50k_plus",
    label: "$50k+",
    range: { low: 50000, high: 65000 },
    isOpenEndedTop: true,
    notes: "Conservative cap [$50,000, $65,000] for open-ended top bucket.",
  },
};

export const AUTO_APR_BUCKETS: Record<
  AutoAprBucketId,
  BucketDefinition<AutoAprBucketId>
> = {
  under_5: { id: "under_5", label: "<5%", range: { low: 0.03, high: 0.05 } },
  "5_7_5": { id: "5_7_5", label: "5–7.5%", range: { low: 0.05, high: 0.075 } },
  "7_5_10": {
    id: "7_5_10",
    label: "7.5–10%",
    range: { low: 0.075, high: 0.1 },
  },
  "10_14": { id: "10_14", label: "10–14%", range: { low: 0.1, high: 0.14 } },
  "14_plus": {
    id: "14_plus",
    label: "14%+",
    range: { low: 0.14, high: 0.2 },
    isOpenEndedTop: true,
    notes: "Conservative cap [14%, 20%] for open-ended top APR bucket.",
  },
  not_sure: {
    id: "not_sure",
    label: "Not sure",
    range: null,
    isFallback: true,
    notes: "Falls back to Fed G.19 60-month new auto rate.",
  },
};

export const HELOC_BALANCE_BUCKETS: Record<
  HelocBalanceBucketId,
  BucketDefinition<HelocBalanceBucketId>
> = {
  under_15k: {
    id: "under_15k",
    label: "<$15k",
    range: { low: 5000, high: 15000 },
  },
  "15k_35k": {
    id: "15k_35k",
    label: "$15k–$35k",
    range: { low: 15000, high: 35000 },
  },
  "35k_75k": {
    id: "35k_75k",
    label: "$35k–$75k",
    range: { low: 35000, high: 75000 },
  },
  "75k_plus": {
    id: "75k_plus",
    label: "$75k+",
    range: { low: 75000, high: 100000 },
    isOpenEndedTop: true,
    notes: "Conservative cap [$75,000, $100,000] for open-ended top bucket.",
  },
};

export const HELOC_RATE_BUCKETS: Record<
  HelocRateBucketId,
  BucketDefinition<HelocRateBucketId>
> = {
  under_8: { id: "under_8", label: "<8%", range: { low: 0.065, high: 0.08 } },
  "8_9_5": { id: "8_9_5", label: "8–9.5%", range: { low: 0.08, high: 0.095 } },
  "9_5_plus": {
    id: "9_5_plus",
    label: "9.5%+",
    range: { low: 0.095, high: 0.12 },
    isOpenEndedTop: true,
    notes: "Conservative cap [9.5%, 12%] for open-ended top rate bucket.",
  },
  not_sure: {
    id: "not_sure",
    label: "Not sure",
    range: null,
    isFallback: true,
    notes: "Falls back to Bank Prime + 0.50%.",
  },
};

export const STUDENT_LOAN_BALANCE_BUCKETS: Record<
  StudentLoanBalanceBucketId,
  BucketDefinition<StudentLoanBalanceBucketId>
> = {
  under_15k: {
    id: "under_15k",
    label: "<$15k",
    range: { low: 5000, high: 15000 },
  },
  "15k_35k": {
    id: "15k_35k",
    label: "$15k–$35k",
    range: { low: 15000, high: 35000 },
  },
  "35k_75k": {
    id: "35k_75k",
    label: "$35k–$75k",
    range: { low: 35000, high: 75000 },
  },
  "75k_plus": {
    id: "75k_plus",
    label: "$75k+",
    range: { low: 75000, high: 100000 },
    isOpenEndedTop: true,
    notes: "Conservative cap [$75,000, $100,000] for open-ended top bucket.",
  },
};

export const STUDENT_LOAN_APR_BUCKETS: Record<
  StudentLoanAprBucketId,
  BucketDefinition<StudentLoanAprBucketId>
> = {
  under_5: { id: "under_5", label: "<5%", range: { low: 0.035, high: 0.05 } },
  "5_7": { id: "5_7", label: "5–7%", range: { low: 0.05, high: 0.07 } },
  "7_9": { id: "7_9", label: "7–9%", range: { low: 0.07, high: 0.09 } },
  "9_plus": {
    id: "9_plus",
    label: "9%+",
    range: { low: 0.09, high: 0.12 },
    isOpenEndedTop: true,
    notes: "Conservative cap [9%, 12%] for open-ended top APR bucket.",
  },
  not_sure: {
    id: "not_sure",
    label: "Not sure",
    range: null,
    isFallback: true,
    notes: "Falls back to Federal Student Aid blended undergrad/grad rate.",
  },
};

export const INSURANCE_SHOPPED_YEARS: Record<InsuranceShoppedBucketId, number> =
  {
    under_1: 0.5,
    "1_2": 1.5,
    "3_4": 3.5,
    "5_plus": 5,
  };

export const INSURANCE_MONTHLY_BUCKETS: Record<
  InsuranceMonthlyBucketId,
  BucketDefinition<InsuranceMonthlyBucketId>
> = {
  under_150: {
    id: "under_150",
    label: "<$150",
    range: { low: 90, high: 150 },
  },
  "150_250": {
    id: "150_250",
    label: "$150–$250",
    range: { low: 150, high: 250 },
  },
  "250_400": {
    id: "250_400",
    label: "$250–$400",
    range: { low: 250, high: 400 },
  },
  "400_plus": {
    id: "400_plus",
    label: "$400+",
    range: { low: 400, high: 550 },
    isOpenEndedTop: true,
    notes: "Conservative cap [$400, $550]/mo for open-ended top bucket.",
  },
  not_sure: {
    id: "not_sure",
    label: "Not sure",
    range: null,
    isFallback: true,
    notes: "Falls back to BLS CEX vehicle insurance monthly average.",
  },
};

export const WIRELESS_LINE_COUNTS: Record<WirelessLinesBucketId, number> = {
  "1": 1,
  "2": 2,
  "3": 3,
  "4_plus": 4,
};

export const WIRELESS_MONTHLY_BUCKETS: Record<
  WirelessMonthlyBucketId,
  BucketDefinition<WirelessMonthlyBucketId>
> = {
  under_60: { id: "under_60", label: "<$60", range: { low: 35, high: 60 } },
  "60_110": { id: "60_110", label: "$60–$110", range: { low: 60, high: 110 } },
  "110_160": {
    id: "110_160",
    label: "$110–$160",
    range: { low: 110, high: 160 },
  },
  "160_220": {
    id: "160_220",
    label: "$160–$220",
    range: { low: 160, high: 220 },
  },
  "220_plus": {
    id: "220_plus",
    label: "$220+",
    range: { low: 220, high: 280 },
    isOpenEndedTop: true,
    notes: "Conservative cap [$220, $280]/mo for open-ended top bucket.",
  },
};

export const INTERNET_MONTHLY_BUCKETS: Record<
  InternetMonthlyBucketId,
  BucketDefinition<InternetMonthlyBucketId>
> = {
  under_55: { id: "under_55", label: "<$55", range: { low: 35, high: 55 } },
  "55_80": { id: "55_80", label: "$55–$80", range: { low: 55, high: 80 } },
  "80_110": { id: "80_110", label: "$80–$110", range: { low: 80, high: 110 } },
  "110_plus": {
    id: "110_plus",
    label: "$110+",
    range: { low: 110, high: 150 },
    isOpenEndedTop: true,
    notes: "Conservative cap [$110, $150]/mo for open-ended top bucket.",
  },
};

export const SUBSCRIPTION_CUT_COUNTS: Record<
  SubscriptionCountBucketId,
  { label: string; cutsRange: NumericRange; isFallback?: boolean }
> = {
  "0_3": { label: "0–3", cutsRange: { low: 0, high: 0 } },
  "4_7": { label: "4–7", cutsRange: { low: 1, high: 2 } },
  "8_12": { label: "8–12", cutsRange: { low: 2, high: 3 } },
  "13_plus": { label: "13+", cutsRange: { low: 2, high: 4 } },
  no_idea: {
    label: "No idea",
    cutsRange: { low: 2, high: 4 },
    isFallback: true,
  },
};
