export type BenchmarkUnit =
  | "percent_apr"
  | "percent_apy"
  | "usd_monthly"
  | "usd_annual"
  | "percent_share";

export type RefreshCadence =
  | "weekly"
  | "monthly"
  | "quarterly"
  | "annually"
  | "post_fomc";

export type BenchmarkValue = number | { low: number; high: number };

export interface BenchmarkEntry {
  id: string;
  label: string;
  value: BenchmarkValue | null;
  unit: BenchmarkUnit;
  asOfDate: string;
  sourceName: string;
  sourceSeriesId: string;
  sourceUrl: string;
  refreshCadence: RefreshCadence;
  notes: string;
  verified: boolean;
  derived?: boolean;
}

export interface BenchmarkMeta {
  schemaVersion: string;
  lastReviewedDate: string;
  nextScheduledReviewDate: string;
  staleAfterDays: number;
}

export const BENCHMARK_IDS = [
  "mortgage_30yr_fixed",
  "mortgage_15yr_fixed",
  "savings_national_avg",
  "checking_interest_avg",
  "fed_funds_target_range",
  "hysa_competitive_range",
  "credit_card_avg_apr",
  "auto_loan_60mo_avg",
  "bank_prime_rate",
  "student_loan_federal_undergrad",
  "student_loan_federal_grad",
  "student_loan_private_refi",
  "household_auto_ins_avg",
  "insurance_switch_range",
  "wireless_plan_benchmark",
  "broadband_benchmark",
  "subscription_unit_cost",
] as const;

export type BenchmarkId = (typeof BENCHMARK_IDS)[number];

export type BenchmarkMap = Record<BenchmarkId, BenchmarkEntry>;

export interface BenchmarkDataset {
  meta: BenchmarkMeta;
  entries: BenchmarkMap;
}

export const BENCHMARK_META: BenchmarkMeta = {
  schemaVersion: "1.0.0",
  lastReviewedDate: "2026-12-11",
  nextScheduledReviewDate: "2027-01-25",
  staleAfterDays: 45,
};

export const BENCHMARKS: BenchmarkMap = {
  mortgage_30yr_fixed: {
    id: "mortgage_30yr_fixed",
    label: "30-Year Fixed Rate Mortgage Average (PMMS)",
    value: 0.0723,
    unit: "percent_apr",
    asOfDate: "2026-12-10",
    sourceName: "Freddie Mac Primary Mortgage Market Survey (via FRED)",
    sourceSeriesId: "FRED: MORTGAGE30US",
    sourceUrl: "https://fred.stlouisfed.org/series/MORTGAGE30US",
    refreshCadence: "weekly",
    notes: "National average 30-year fixed-rate mortgage contract rate.",
    verified: true,
  },
  mortgage_15yr_fixed: {
    id: "mortgage_15yr_fixed",
    label: "15-Year Fixed Rate Mortgage Average (PMMS)",
    value: 0.0651,
    unit: "percent_apr",
    asOfDate: "2026-12-10",
    sourceName: "Freddie Mac Primary Mortgage Market Survey (via FRED)",
    sourceSeriesId: "FRED: MORTGAGE15US",
    sourceUrl: "https://fred.stlouisfed.org/series/MORTGAGE15US",
    refreshCadence: "weekly",
    notes: "National average 15-year fixed-rate mortgage contract rate.",
    verified: true,
  },
  savings_national_avg: {
    id: "savings_national_avg",
    label: "FDIC National Average Savings Rate",
    value: 0.0039,
    unit: "percent_apy",
    asOfDate: "2026-11-01",
    sourceName: "FDIC National Rates and Rate Caps (via FRED)",
    sourceSeriesId: "FRED: SNDR",
    sourceUrl: "https://fred.stlouisfed.org/series/SNDR",
    refreshCadence: "monthly",
    notes:
      "National deposit rate on savings accounts ($2,500 tier). November 2026 release (0.39% APY).",
    verified: true,
  },
  checking_interest_avg: {
    id: "checking_interest_avg",
    label: "FDIC National Average Interest Checking Rate",
    value: 0.0007,
    unit: "percent_apy",
    asOfDate: "2026-11-16",
    sourceName: "FDIC National Rates and Rate Caps",
    sourceSeriesId: "FDIC: Interest Checking",
    sourceUrl: "https://www.fdic.gov/national-rates-and-rate-caps",
    refreshCadence: "monthly",
    notes:
      "National deposit rate on interest checking accounts ($2,500 tier), verified 0.07% on FDIC.gov November 2026 table.",
    verified: true,
  },
  fed_funds_target_range: {
    id: "fed_funds_target_range",
    label: "Federal Funds Target Range",
    value: { low: 0.04, high: 0.0425 },
    unit: "percent_apr",
    asOfDate: "2026-12-11",
    sourceName: "Federal Reserve H.15 (via FRED DFEDTARL / DFEDTARU)",
    sourceSeriesId: "FRED: DFEDTARL / DFEDTARU",
    sourceUrl: "https://fred.stlouisfed.org/series/DFEDTARU",
    refreshCadence: "post_fomc",
    notes:
      "Lower limit from FRED DFEDTARL (4.00%) and upper limit from FRED DFEDTARU (4.25%).",
    verified: true,
  },
  hysa_competitive_range: {
    id: "hysa_competitive_range",
    label: "Competitive HYSA Yield Range (Derived Estimate)",
    value: { low: 0.035, high: 0.0425 },
    unit: "percent_apy",
    asOfDate: "2026-12-11",
    sourceName: "Derived estimate from the Fed funds target range (not a sourced rate)",
    sourceSeriesId: "FRED: DFEDTARL / DFEDTARU (derived)",
    sourceUrl: "https://fred.stlouisfed.org/series/DFEDTARU",
    refreshCadence: "post_fomc",
    notes:
      "Derived estimate: Fed funds target range (DFEDTARL 4.00% to DFEDTARU 4.25%) minus 0.50% to 0.00% (3.50%–4.25%). Not a directly sourced bank rate.",
    verified: true,
    derived: true,
  },
  credit_card_avg_apr: {
    id: "credit_card_avg_apr",
    label: "Commercial Bank Credit Card Average APR (All Accounts)",
    value: 0.2119,
    unit: "percent_apr",
    asOfDate: "2026-08-01",
    sourceName: "Federal Reserve G.19 Consumer Credit (via FRED)",
    sourceSeriesId: "FRED: TERMCBCCALLNS",
    sourceUrl: "https://fred.stlouisfed.org/series/TERMCBCCALLNS",
    refreshCadence: "quarterly",
    notes: "Average nominal APR across all commercial bank credit card accounts.",
    verified: true,
  },
  auto_loan_60mo_avg: {
    id: "auto_loan_60mo_avg",
    label: "60-Month New Auto Loan Average APR",
    value: 0.0754,
    unit: "percent_apr",
    asOfDate: "2026-08-01",
    sourceName: "Federal Reserve G.19 Consumer Credit (via FRED)",
    sourceSeriesId: "FRED: RIFLPBCIANM60NM",
    sourceUrl: "https://fred.stlouisfed.org/series/RIFLPBCIANM60NM",
    refreshCadence: "quarterly",
    notes:
      "Finance rate on consumer installment loans at commercial banks, 60-month new auto loans.",
    verified: true,
  },
  bank_prime_rate: {
    id: "bank_prime_rate",
    label: "Bank Prime Loan Rate",
    value: 0.07,
    unit: "percent_apr",
    asOfDate: "2026-12-03",
    sourceName: "Federal Reserve H.15 Selected Interest Rates (via FRED)",
    sourceSeriesId: "FRED: DPRIME",
    sourceUrl: "https://fred.stlouisfed.org/series/DPRIME",
    refreshCadence: "post_fomc",
    notes: "U.S. bank prime loan rate (7.00%).",
    verified: true,
  },
  student_loan_federal_undergrad: {
    id: "student_loan_federal_undergrad",
    label: "Federal Direct Undergraduate Student Loan Rate (2026–27)",
    value: 0.0652,
    unit: "percent_apr",
    asOfDate: "2026-07-01",
    sourceName: "Federal Student Aid (U.S. Department of Education)",
    sourceSeriesId: "FSA: Direct Subsidized/Unsubsidized Undergraduate",
    sourceUrl: "https://studentaid.gov/understand-aid/types/loans/interest-rates",
    refreshCadence: "annually",
    notes:
      "Fixed rate for Direct Subsidized and Unsubsidized Loans for undergraduates first disbursed July 1, 2026 – June 30, 2027 (6.52%).",
    verified: true,
  },
  student_loan_federal_grad: {
    id: "student_loan_federal_grad",
    label: "Federal Direct Graduate Student Loan Rate (2026–27)",
    value: 0.0807,
    unit: "percent_apr",
    asOfDate: "2026-07-01",
    sourceName: "Federal Student Aid (U.S. Department of Education)",
    sourceSeriesId: "FSA: Direct Unsubsidized Graduate/Professional",
    sourceUrl: "https://studentaid.gov/understand-aid/types/loans/interest-rates",
    refreshCadence: "annually",
    notes:
      "Fixed rate for Direct Unsubsidized Loans for graduate/professional students first disbursed July 1, 2026 – June 30, 2027 (8.07%).",
    verified: true,
  },
  student_loan_private_refi: {
    id: "student_loan_private_refi",
    label: "Private Student Loan Refinance Benchmark Rate (10-Yr Fixed, 720–779 Credit)",
    value: 0.0674,
    unit: "percent_apr",
    asOfDate: "2026-12-10",
    sourceName: "Credible",
    sourceSeriesId: "Credible: 10-Yr Fixed Refi APR (720-779)",
    sourceUrl: "https://www.credible.com/refinance-student-loans",
    refreshCadence: "quarterly",
    notes:
      "6.74% average APR for good credit (720–779), 10-year fixed private student loan refinance (Sep–Nov 2026 data).",
    verified: true,
  },
  household_auto_ins_avg: {
    id: "household_auto_ins_avg",
    label: "Average Annual Household Vehicle Insurance Spend (2025 CEX)",
    value: 2152.69,
    unit: "usd_annual",
    asOfDate: "2026-10-29",
    sourceName: "U.S. Bureau of Labor Statistics Consumer Expenditure Surveys (2025)",
    sourceSeriesId: "BLS: CEX Table 2500 (Vehicle insurance)",
    sourceUrl:
      "https://www.bls.gov/cex/tables/calendar-year/mean/cu-all-detail-2025.xlsx",
    refreshCadence: "annually",
    notes:
      "All consumer units mean annual expenditure on vehicle insurance ($2,152.69/yr) from 2025 CEX Table 2500 released October 29, 2026.",
    verified: true,
  },
  insurance_switch_range: {
    id: "insurance_switch_range",
    label: "Car Insurance Switcher Annual Savings Range",
    value: { low: 100, high: 461 },
    unit: "usd_annual",
    asOfDate: "2025-09-05",
    sourceName: "Consumer Reports / LendingTree",
    sourceSeriesId: "Consumer Reports 2025 / LendingTree Mar 2025",
    sourceUrl:
      "https://www.consumerreports.org/money/car-insurance/why-most-drivers-switch-car-insurance-how-much-they-save-a7899329065/",
    refreshCadence: "annually",
    notes:
      "Switchers saved a median of $461/yr (Consumer Reports, Sep 5, 2025); conservative floor $100/yr (LendingTree, Mar 24, 2025: 63% of switchers saved at least $100/yr).",
    verified: true,
  },
  wireless_plan_benchmark: {
    id: "wireless_plan_benchmark",
    label: "MVNO Wireless Plan Monthly Per-Line Benchmark",
    value: 44,
    unit: "usd_monthly",
    asOfDate: "2026-11-17",
    sourceName: "WhistleOut",
    sourceSeriesId: "WhistleOut: Mobile Overspending Report",
    sourceUrl:
      "https://www.whistleout.com/CellPhones/Guides/mobile-overspending-report",
    refreshCadence: "annually",
    notes:
      "$44/mo per line average on MVNOs vs. $76/mo per line for big-3 carrier customers (WhistleOut, Nov 17, 2026).",
    verified: true,
  },
  broadband_benchmark: {
    id: "broadband_benchmark",
    label: "Home Broadband Monthly Target Range",
    value: { low: 40, high: 55 },
    unit: "usd_monthly",
    asOfDate: "2026-03-25",
    sourceName: "BroadbandNow",
    sourceSeriesId: "BroadbandNow: U.S. Broadband Pricing",
    sourceUrl: "https://broadbandnow.com/",
    refreshCadence: "annually",
    notes:
      "$81.16/mo national average; entry plans about $40/mo (target band $40–$55/mo).",
    verified: true,
  },
  subscription_unit_cost: {
    id: "subscription_unit_cost",
    label: "Average Monthly Cost Per Streaming Subscription",
    value: 16,
    unit: "usd_monthly",
    asOfDate: "2025-03-25",
    sourceName: "Deloitte Digital Media Trends 2025",
    sourceSeriesId: "Deloitte: Digital Media Trends 2025",
    sourceUrl:
      "https://www.deloitte.com/us/en/insights/industry/technology/digital-media-trends-consumption-habits-survey.html",
    refreshCadence: "annually",
    notes:
      "$69/mo for 4 paid streaming services (~$16–$17.25 per service); uses conservative $16/mo unit cost.",
    verified: true,
  },
};

export const BENCHMARK_DATASET: BenchmarkDataset = {
  meta: BENCHMARK_META,
  entries: BENCHMARKS,
};
