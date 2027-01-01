import type { FaqItem } from "@/lib/schema";

export const CYBERCAB_FLEET_PATH = "/tools/cybercab-fleet";
export const CYBERCAB_FLEET_URL_VERSION = "1";
export const EP32_POST_PATH = "/blog/cybercab-fleet-business-for-dads";
export const EP32_EPISODE_PATH = "/episodes/e9bYNmHOjzQ";
export const EP32_VIDEO_ID = "e9bYNmHOjzQ";

export const FLEET_EPA_KWH_PER_GALLON = 33.7;
export const FLEET_PAYBACK_DISPLAY_MONTHS = 240;
export const FLEET_REMEMBER_STORAGE_KEY = "dad-ledger-cybercab-fleet";

export const FLEET_DESTINATION_FEE = 1_390;
export const FLEET_FIRST_BUYER_EXTRAS = 2_309.88;
export const FLEET_FIRST_BUYER_OUT_THE_DOOR = 32_299.88;

export const FLEET_TERMS_AS_OF = "December 26, 2026";
export const FLEET_ELECTRICITY_AS_OF = "December 26, 2026";
export const FLEET_PRICE_AS_OF = "December 23, 2026";
export const FLEET_LOAN_RATE_AS_OF = "Q2 2026";

export const FLEET_TITLE =
  "Cybercab Fleet Calculator: Costs, Earnings & Payback | The Dad Ledger";
export const FLEET_META_DESCRIPTION =
  "Free Cybercab fleet calculator. See how 1 to 25 cars could earn, what they cost, and how many it could take to replace a paycheck.";
export const FLEET_H1 = "What if you owned a fleet of Tesla Cybercabs?";
export const FLEET_EYEBROW = "Cybercab Fleet Calculator";
export const FLEET_SUBTITLE =
  "Pick 1 to 25 cars, tweak the numbers, and see what it really takes to replace a paycheck.";
export const FLEET_DIRECT_ANSWER = FLEET_SUBTITLE;
export const FLEET_PAGE_DISCLAIMER =
  "Illustrative model only: assumes Tesla allows private owner fleets and depends on your inputs. Educational tool from The Dad Ledger, not financial, tax or investment advice, and not affiliated with Tesla.";

export const FLEET_PERSONAL_USE_NOTE =
  "As of December 26, 2026, the personal Cybercab agreement requires Tesla's written authorization for Robotaxi, ride-hail, delivery, or rental use.";

export const FLEET_PERSONAL_USE_DETAIL =
  "Tesla has published no owner revenue split, insurance rules, or firm opening date in the sources reviewed. Resale needs Tesla's written consent, and Tesla can buy back the car. Early private sales were limited to one vehicle per customer, so owning a multi-car fleet is also hypothetical.";

export const FLEET_Q2_2027_NOTE =
  "If customer cars join around Q2 2027, that date is the estimate Tesla's AI chief gave on the Q3 2026 earnings call.";

export const FLEET_TODAY_TERMS_LABEL = "Today's terms";
export const FLEET_AUTHORIZED_VIEW_LABEL = "If Tesla authorizes owner cars";
export const FLEET_TODAY_FARE_INCOME =
  "Commercial fare income is $0 under the personal-use agreement, while ownership costs remain.";

export const FLEET_PRICE_NOTES =
  "The Verge reported $29,995; Ep32 uses $29,990. A December 31 update reports a $1,390 destination fee on a window sticker. Charging defaults to public fast charging because the first owner reported his home chargers did not work.";

export const FLEET_LINEAR_NOTE =
  "Fleet results are linear unless the user adds overhead. Keep an emergency fund separate.";

export const FLEET_ILLUSTRATIVE_LABEL = "Illustrative only";
export const FLEET_DISCLAIMER = "Education, not financial advice.";

export const FLEET_NOT_AFFILIATED = "Not affiliated with Tesla.";
export const FLEET_CARD_HONESTY =
  "Illustrative scenario. Owner earnings require Tesla's authorization.";
export const FLEET_NO_VALUE_LEFT = "assuming no value left";
export const FLEET_NA_ZERO_DOWN = "N/A — $0 down";
export const FLEET_DOES_NOT_PAY_BACK = "Does not pay back";
export const FLEET_PAYBACK_20_YEARS = "20+ years";
export const FLEET_PAYBACK_20_YEARS_STRIP = "Payback 20+ years";
export const FLEET_CANT_BREAK_EVEN = "Can't break even with these settings.";
export const FLEET_CARS_WONT_REPLACE =
  "Adding cars won't replace this paycheck under these assumptions.";
export const FLEET_BEYOND_GARAGE = "beyond the 25-car garage";
export const FLEET_LOSING_MONEY = "losing money";
export const FLEET_TAX_RESERVE_LABEL = "rough cash set-aside";
export const FLEET_RESET_LABEL = "Reset numbers";
export const FLEET_CUSTOM_LABEL = "Custom";
export const FLEET_SEND_BUDDY = "Send to a buddy";
export const FLEET_COPY_PLAN = "Copy my plan";
export const FLEET_COPY_LINK = "Copy link";
export const FLEET_COPY_SUMMARY = "Copy summary";
export const FLEET_DOWNLOAD_PNG = "Download PNG";
export const FLEET_DOWNLOAD_CSV = "Download CSV";
export const FLEET_INCLUDE_PAYCHECK = "Include my paycheck goal";
export const FLEET_REMEMBER_LABEL = "Remember my fleet on this device";
export const FLEET_PAUSE_MOTION = "Pause motion";
export const FLEET_RESUME_MOTION = "Resume motion";
export const FLEET_SET_FLEET = "Set my fleet to this";
export const FLEET_DESTINATION_TOGGLE = "Add the $1,390 destination fee";
export const FLEET_ILLUSTRATION_CAPTION =
  "Original illustration of a gold two-door Cybercab. Not a Tesla image.";

export const FLEET_ODOMETER_LABEL = "Estimated net";
export const FLEET_WATCH_CARD_TITLE = "Watch Ryan test these numbers";
export const FLEET_WATCH_CARD_HREF =
  "https://www.youtube.com/watch?v=e9bYNmHOjzQ&utm_source=dadledger&utm_medium=calculator&utm_campaign=cybercab-fleet";
export const FLEET_WATCH_CARD_THUMB =
  "https://i.ytimg.com/vi/e9bYNmHOjzQ/maxresdefault.jpg";
export const FLEET_EP32_VIDEO_TITLE =
  "Could a Cybercab Fleet Replace a Dad's Paycheck?";
export const FLEET_STRESS_TESLA = "Tesla takes 50%";
export const FLEET_STRESS_TESLA_ALREADY = "Tesla takes 50% (already 50%+)";
export const FLEET_STRESS_INSURANCE = "Insurance 2×";
export const FLEET_STRESS_OFFLINE = "3 weeks offline";
export const FLEET_STRESS_FARES = "Fares drop 25%";
export const FLEET_STRESS_LABEL = "Stress test";

export const FLEET_DISTRIBUTION_CARD = "Try these numbers with your own fleet →";
export const FLEET_HOME_CARD_TITLE = "Cybercab Fleet Calculator";
export const FLEET_HOME_CARD_LINK = "Open the Cybercab Fleet Calculator →";
export const FLEET_EP32_SPREADSHEET_LINK =
  "Open the Cybercab Fleet Calculator";

export type FleetPresetId = "conservative" | "base" | "optimistic" | "custom";
export type FleetPurchaseMode = "cash" | "financed";
export type FleetPaycheckPeriod = "month" | "year";
export type FleetRideMode = "miles" | "rides";

export type FleetRange = {
  min: number;
  max: number;
  step: number;
};

export const FLEET_RANGES = {
  cars: { min: 1, max: 25, step: 1 },
  price: { min: 10_000, max: 60_000, step: 10 },
  extraPurchaseCosts: { min: 0, max: 15_000, step: 0.01 },
  downPaymentPct: { min: 0, max: 1, step: 0.01 },
  apr: { min: 0, max: 0.2, step: 0.0001 },
  paidMilesPerDay: { min: 0, max: 300, step: 1 },
  ridesPerDay: { min: 0, max: 100, step: 1 },
  milesPerRide: { min: 1, max: 20, step: 0.1 },
  farePerPaidMile: { min: 0, max: 5, step: 0.01 },
  teslaShare: { min: 0, max: 1, step: 0.01 },
  emptyShare: { min: 0, max: 0.8, step: 0.01 },
  operatingDays: { min: 0, max: 365, step: 1 },
  subscriptionMonthly: { min: 0, max: 1_000, step: 1 },
  insuranceAnnual: { min: 0, max: 20_000, step: 50 },
  cleaningPerDay: { min: 0, max: 100, step: 1 },
  electricityPrice: { min: 0, max: 2, step: 0.001 },
  mpge: { min: 80, max: 300, step: 1 },
  registrationAnnual: { min: 0, max: 5_000, step: 1 },
  otherMonthly: { min: 0, max: 5_000, step: 1 },
  overheadMonthly: { min: 0, max: 20_000, step: 1 },
  remainingValuePct: { min: 0, max: 1, step: 0.01 },
  horizonYears: { min: 1, max: 10, step: 1 },
  taxRate: { min: 0, max: 0.6, step: 0.01 },
  paycheckMonthly: { min: 0, max: 50_000, step: 1 },
} as const satisfies Record<string, FleetRange>;

export const FLEET_LOAN_TERMS = [12, 24, 36, 48, 60, 72, 84] as const;
export type FleetLoanTerm = (typeof FLEET_LOAN_TERMS)[number];

export type FleetOperatingInputs = {
  paidMilesPerDay: number;
  farePerPaidMile: number;
  teslaShare: number;
  emptyShare: number;
  operatingDays: number;
  insuranceAnnual: number;
  cleaningPerDay: number;
};

export const FLEET_PRESETS: Record<
  Exclude<FleetPresetId, "custom">,
  FleetOperatingInputs & { label: string }
> = {
  conservative: {
    label: "Conservative",
    paidMilesPerDay: 50,
    farePerPaidMile: 1.6,
    teslaShare: 0.5,
    emptyShare: 0.35,
    operatingDays: 330,
    insuranceAnnual: 8_000,
    cleaningPerDay: 10,
  },
  base: {
    label: "Base",
    paidMilesPerDay: 100,
    farePerPaidMile: 2.2,
    teslaShare: 0.35,
    emptyShare: 0.25,
    operatingDays: 345,
    insuranceAnnual: 6_000,
    cleaningPerDay: 8,
  },
  optimistic: {
    label: "Optimistic",
    paidMilesPerDay: 140,
    farePerPaidMile: 2.8,
    teslaShare: 0.25,
    emptyShare: 0.2,
    operatingDays: 355,
    insuranceAnnual: 4_500,
    cleaningPerDay: 6,
  },
};

export type FleetInputs = {
  cars: number;
  price: number;
  extraPurchaseCosts: number;
  includeDestinationFee: boolean;
  purchaseMode: FleetPurchaseMode;
  downPaymentPct: number;
  apr: number;
  termMonths: FleetLoanTerm;
  rideMode: FleetRideMode;
  ridesPerDay: number;
  milesPerRide: number;
  paidMilesPerDay: number;
  farePerPaidMile: number;
  teslaShare: number;
  emptyShare: number;
  operatingDays: number;
  subscriptionMonthly: number;
  insuranceAnnual: number;
  cleaningPerDay: number;
  electricityPrice: number;
  mpge: number;
  registrationAnnual: number;
  otherMonthly: number;
  overheadMonthly: number;
  remainingValuePct: number | null;
  horizonYears: number;
  taxEnabled: boolean;
  taxRate: number;
  paycheckAmount: number | null;
  paycheckPeriod: FleetPaycheckPeriod;
  includePaycheckInLink: boolean;
  preset: FleetPresetId;
};

export const FLEET_DEFAULTS: FleetInputs = {
  cars: 1,
  price: 29_990,
  extraPurchaseCosts: 0,
  includeDestinationFee: false,
  purchaseMode: "financed",
  downPaymentPct: 0,
  apr: 0.0714,
  termMonths: 60,
  rideMode: "miles",
  ridesPerDay: 20,
  milesPerRide: 5,
  paidMilesPerDay: 100,
  farePerPaidMile: 2.2,
  teslaShare: 0.35,
  emptyShare: 0.25,
  operatingDays: 345,
  subscriptionMonthly: 299,
  insuranceAnnual: 6_000,
  cleaningPerDay: 8,
  electricityPrice: 0.554,
  mpge: 176,
  registrationAnnual: 802,
  otherMonthly: 0,
  overheadMonthly: 0,
  remainingValuePct: null,
  horizonYears: 5,
  taxEnabled: false,
  taxRate: 0,
  paycheckAmount: null,
  paycheckPeriod: "year",
  includePaycheckInLink: false,
  preset: "base",
};

export type FleetSourceTag = "Source" | "Assumption";

export type FleetSourceItem = {
  id: string;
  label: string;
  tag: FleetSourceTag;
  detail: string;
  href?: string;
  dated?: string;
};

export const FLEET_SOURCES: FleetSourceItem[] = [
  {
    id: "price",
    label: "Vehicle price $29,990",
    tag: "Source",
    detail: "Before taxes and fees.",
    href: "https://www.notateslaapp.com/news/5245/tesla-makes-history-with-first-personal-cybercab-delivery",
    dated: FLEET_PRICE_AS_OF,
  },
  {
    id: "subscription",
    label: "Autonomy subscription $299 a month",
    tag: "Source",
    detail:
      "Required, first month free, price can change on one month's notice.",
    href: "https://www.notateslaapp.com/news/5245/tesla-makes-history-with-first-personal-cybercab-delivery",
    dated: FLEET_PRICE_AS_OF,
  },
  {
    id: "apr",
    label: "Loan APR 7.14%",
    tag: "Source",
    detail: "Federal Reserve G.19 average, Q2 2026, via Show Real Cost. Not an offer.",
    href: "https://www.showrealcost.com/rates/new-car-loan-60-months",
    dated: FLEET_LOAN_RATE_AS_OF,
  },
  {
    id: "electricity",
    label: "Electricity $0.554/kWh",
    tag: "Source",
    detail: "US average public fast charging.",
    href: "https://dcfctracker.com/ev-pricing",
    dated: FLEET_ELECTRICITY_AS_OF,
  },
  {
    id: "mpge",
    label: "Efficiency 176 MPGe",
    tag: "Source",
    detail: "Window sticker.",
    href: "https://cybercabtrackr.com/news/first-private-cybercab-delivery/",
    dated: FLEET_PRICE_AS_OF,
  },
  {
    id: "registration",
    label: "Registration $802 a year",
    tag: "Source",
    detail: "AAA 2026 average car, via FSDriving. Not Cybercab-specific.",
    href: "https://fsdriving.com/costs",
    dated: "2026",
  },
  {
    id: "fare-context",
    label: "Tracked median fare $3.38 per paid mile",
    tag: "Source",
    detail: "90 days to November 26, 2026. Context only; scenarios use less.",
    href: "https://fsdriving.com/costs",
    dated: "November 26, 2026",
  },
  {
    id: "destination",
    label: "Reported $1,390 destination fee",
    tag: "Source",
    detail: "Optional toggle under Advanced. Default off to match Ep32.",
    href: "https://victorcaballero.com/tesla-cybercab-robotaxi-weekly-update-december-31-2026/",
    dated: "December 31, 2026",
  },
  {
    id: "first-buyer",
    label: "First buyer's $2,309.88 extra ($32,299.88 out the door)",
    tag: "Source",
    detail: "Optional one-tap entry under Advanced.",
    href: "https://evxl.co/2026/12/23/tesla-first-private-cybercab-delivery/",
    dated: FLEET_PRICE_AS_OF,
  },
  {
    id: "ep32",
    label: "Ep32 operating assumptions",
    tag: "Assumption",
    detail:
      "Paid miles, fare, Tesla share, empty miles, operating days, insurance, cleaning, 60-month term, and 100% financing match the Ep32 companion post.",
    href: "https://www.dadledger.com/blog/cybercab-fleet-business-for-dads",
    dated: FLEET_TERMS_AS_OF,
  },
];

export const cybercabFleetFaqs: FaqItem[] = [
  {
    question: "How much does a Cybercab cost?",
    answer:
      "$29,990 before taxes and fees, plus a required $299 monthly subscription.",
  },
  {
    question: "How much can one Cybercab make per year?",
    answer:
      "About $24,200 in the illustrative financed Base case, before income tax; the Conservative case loses about $12,300.",
  },
  {
    question: "Can I earn money with a personal Cybercab today?",
    answer:
      "Not without Tesla's written authorization, under the personal-use agreement.",
  },
  {
    question: "How much does Tesla take from each fare?",
    answer:
      "Tesla has not published an owner split; the calculator uses editable assumptions.",
  },
  {
    question: "What costs does the Cybercab subscription cover?",
    answer:
      "Software, tires, windshield and wipers, camera cleaning, inspections, and roadside help. The owner pays charging, insurance, registration, parking, and cleaning.",
  },
  {
    question: "How is break-even calculated?",
    answer:
      "Break-even paid miles per day equals fleet fixed costs divided by fleet size, operating days, and contribution per paid mile. Contribution per paid mile is fare times one minus Tesla's share, minus electricity per mile divided by one minus empty share. In the Base case, one car breaks even at about 46 paid miles a day.",
  },
];

export const FLEET_QUICK_PICKS = [1, 5, 10, 25] as const;
export const FLEET_QUICK_GOALS = [60_000, 90_000, 120_000, 150_000] as const;

export const FLEET_MAIN_SLIDERS = [
  "paidMilesPerDay",
  "farePerPaidMile",
  "teslaShare",
  "insuranceAnnual",
] as const;
