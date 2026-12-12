import type { BenchmarkId, BenchmarkMap } from "@/data/benchmarks";

export type LeakCategory = "rate_math" | "spend_gap";

export type LeakModuleId =
  | "savings"
  | "credit_cards"
  | "mortgage"
  | "auto"
  | "heloc"
  | "student_loans"
  | "insurance"
  | "wireless_internet"
  | "subscriptions";

export type TriageItemId =
  | "mortgage"
  | "auto"
  | "credit_cards"
  | "student_loans"
  | "heloc"
  | "savings";

export interface NumericRange {
  low: number;
  high: number;
}

export interface BucketDefinition<TId extends string = string> {
  id: TId;
  label: string;
  range: NumericRange | null;
  isOpenEndedTop?: boolean;
  isFallback?: boolean;
  notes?: string;
}

export type SavingsBalanceBucketId =
  | "under_2k"
  | "2k_5k"
  | "5k_15k"
  | "15k_30k"
  | "30k_60k"
  | "60k_plus";

export type SavingsLocationId = "big_bank" | "hysa" | "mix" | "not_sure";

export type CreditCardBalanceBucketId =
  | "0"
  | "1k_3k"
  | "3k_7k"
  | "7k_15k"
  | "15k_25k"
  | "25k_plus";

export type CreditCardAprBucketId =
  | "under_18"
  | "18_22"
  | "22_26"
  | "26_plus"
  | "not_sure";

export type MortgageBalanceBucketId =
  | "under_150k"
  | "150k_300k"
  | "300k_500k"
  | "500k_750k"
  | "750k_plus";

export type MortgageRateBucketId =
  | "under_4_5"
  | "4_5_5_9"
  | "6_0_6_9"
  | "7_0_7_75"
  | "7_75_plus"
  | "arm_or_not_sure";

export type AutoBalanceBucketId =
  | "under_10k"
  | "10k_20k"
  | "20k_35k"
  | "35k_50k"
  | "50k_plus";

export type AutoAprBucketId =
  | "under_5"
  | "5_7_5"
  | "7_5_10"
  | "10_14"
  | "14_plus"
  | "not_sure";

export type HelocBalanceBucketId =
  | "under_15k"
  | "15k_35k"
  | "35k_75k"
  | "75k_plus";

export type HelocRateBucketId =
  | "under_8"
  | "8_9_5"
  | "9_5_plus"
  | "not_sure";

export type StudentLoanBalanceBucketId =
  | "under_15k"
  | "15k_35k"
  | "35k_75k"
  | "75k_plus";

export type StudentLoanTypeId = "federal" | "private" | "both_or_not_sure";

export type StudentLoanAprBucketId =
  | "under_5"
  | "5_7"
  | "7_9"
  | "9_plus"
  | "not_sure";

export type InsuranceShoppedBucketId =
  | "under_1"
  | "1_2"
  | "3_4"
  | "5_plus";

export type InsuranceMonthlyBucketId =
  | "under_150"
  | "150_250"
  | "250_400"
  | "400_plus"
  | "not_sure";

export type WirelessLinesBucketId = "1" | "2" | "3" | "4_plus";

export type WirelessMonthlyBucketId =
  | "under_60"
  | "60_110"
  | "110_160"
  | "160_220"
  | "220_plus";

export type InternetMonthlyBucketId =
  | "under_55"
  | "55_80"
  | "80_110"
  | "110_plus";

export type SubscriptionCountBucketId =
  | "0_3"
  | "4_7"
  | "8_12"
  | "13_plus"
  | "no_idea";

export interface SavingsInput {
  balanceBucket: SavingsBalanceBucketId;
  location: SavingsLocationId;
}

export interface CreditCardInput {
  balanceBucket: CreditCardBalanceBucketId;
  aprBucket: CreditCardAprBucketId;
}

export interface MortgageInput {
  balanceBucket: MortgageBalanceBucketId;
  rateBucket: MortgageRateBucketId;
}

export interface AutoLoanInput {
  balanceBucket: AutoBalanceBucketId;
  aprBucket: AutoAprBucketId;
}

export interface HelocInput {
  balanceBucket: HelocBalanceBucketId;
  rateBucket: HelocRateBucketId;
}

export interface StudentLoanInput {
  balanceBucket: StudentLoanBalanceBucketId;
  loanType: StudentLoanTypeId;
  aprBucket: StudentLoanAprBucketId;
}

export interface InsuranceInput {
  yearsSinceShopped: InsuranceShoppedBucketId;
  monthlySpendBucket: InsuranceMonthlyBucketId;
}

export interface WirelessInternetInput {
  lines: WirelessLinesBucketId;
  cellMonthlyBucket: WirelessMonthlyBucketId;
  internetMonthlyBucket: InternetMonthlyBucketId;
}

export interface SubscriptionsInput {
  countBucket: SubscriptionCountBucketId;
}

export interface HouseholdAuditInput {
  triage: TriageItemId[];
  savings?: SavingsInput;
  creditCards?: CreditCardInput;
  mortgage?: MortgageInput;
  auto?: AutoLoanInput;
  heloc?: HelocInput;
  studentLoans?: StudentLoanInput;
  insurance: InsuranceInput;
  wirelessInternet: WirelessInternetInput;
  subscriptions: SubscriptionsInput;
}

export interface WizardDraftInput {
  triage: TriageItemId[];
  savings?: Partial<SavingsInput>;
  creditCards?: Partial<CreditCardInput>;
  mortgage?: Partial<MortgageInput>;
  auto?: Partial<AutoLoanInput>;
  heloc?: Partial<HelocInput>;
  studentLoans?: Partial<StudentLoanInput>;
  insurance?: Partial<InsuranceInput>;
  wirelessInternet?: Partial<WirelessInternetInput>;
  subscriptions?: Partial<SubscriptionsInput>;
}

export interface LeakFlags {
  locked_door?: boolean;
  open_window?: boolean;
  worthALook?: boolean;
  priority_risk_alert?: boolean;
  federalProtectionWarning?: boolean;
  unverifiedBenchmark?: boolean;
  excludedFromTotals?: boolean;
}

export interface LeakResult {
  id: LeakModuleId;
  category: LeakCategory;
  low: number;
  high: number;
  usedFallback: boolean;
  benchmarkIds: BenchmarkId[];
  flags: LeakFlags;
  mathSummary: string;
  extraNotes?: string[];
}

export type ShieldStatus = "locked_door" | "open_window" | "mixed" | "neutral";

export interface RankedAuditSummary {
  top3: LeakResult[];
  remaining: LeakResult[];
  allResults: LeakResult[];
  headlineRange: NumericRange;
  shieldStatus: ShieldStatus;
  lockedDoors: LeakModuleId[];
  openWindows: LeakModuleId[];
  excludedUnverified: LeakModuleId[];
}

export type BenchmarkSet = BenchmarkMap;
