# The Bank of Dad Rate & Bill Check (`/rate-audit/app`) — Product & Engineering Plan (v1)

**Brand:** The Dad Ledger (`dadledger.com`) | Tagline: *"Building Wealth. Securing Legacy."*
**Repo:** `RyanFSpack/dad-ledger` (Next.js App Router, TypeScript, Vercel Hobby)
**Gate Flow:** Kajabi opt-in at `/rate-audit` → redirect to `/rate-audit/thank-you` (`noindex`) → app at `/rate-audit/app` (`noindex`, soft gate, no auth)
**Audience:** Busy US dads on mobile, no bank statements in hand, ~3 minutes to complete.
**Status:** Planning spec ready for `grokbot` + Gemini API execution.

---

## 1. Concept Pressure-Test & Naming

### Product Name
* **Primary Title:** **The Bank of Dad Rate & Bill Check**
* **Subtitle:** *"Find your top 3 household money leaks in 3 minutes—no statements required."*

### Core Product Guardrails (Why Dads Will Finish & Trust It)
1. **Triage First (Keep It Under 3 Minutes):** Gate loan/savings modules behind a 1-tap Step 0 screener (*"What's on your household counter right now?"*). A dad with no HELOC or student loans skips those screens automatically (8–11 total taps).
2. **Replace Arbitrary 0–100 Scores:** A composite score violates the *"no made-up numbers"* rule and can feel judgmental. Instead, show:
   * **Estimated Annual Leak Range** (`$X – $Y / yr` across the Top 3 opportunities), and
   * **Fixed vs. Variable Shield** (*"Locked Door"* vs. *"Open Window"*—matching Ryan's YouTube mental model).
3. **Live Progressive Payoff:** Display a sticky `"Est. Leaks Found So Far: $X – $Y / yr"` pill after Step 1 so the user sees immediate value before finishing.
4. **Celebrate What's Already Locked In:** If a dad has a 4.5%–6.5% fixed mortgage (below today's ~7.23% PMMS average), show a green **"Locked Door Verified — Keep It"** badge instead of forcing a fake refinance leak.
5. **Two Honest Output Tiers:**
   * **Rate-Math Leaks** (Savings, Credit Cards, Mortgage, Auto, HELOC, Student Loans) — exact interest/amortization math from sourced federal benchmarks.
   * **Loyalty-Tax / Spend-Gap Audits** (Insurance, Wireless, Internet, Subscriptions) — bounded against published national spend/switching studies and clearly labeled as *re-shopping opportunities*, never guaranteed savings.
6. **Private Sharing Over Public Sharing:** Provide a 1-page ink-friendly **Print / Save PDF Plan** (`@media print`) and a **"Share with another dad"** button that copies `https://www.dadledger.com/rate-audit` (the opt-in page, never `/rate-audit/app`).

---

## 2. Exact 3-Minute Input List & Leak Formulas

Every numeric input uses large tap-friendly bucket chips (`[B_low, B_high]`) plus a `"Not sure"` option—zero keyboard typing required on mobile. Open-ended top buckets (e.g., `$60k+`) map to a labeled conservative cap (e.g., `[60000, 80000]`). Always clamp negative outputs to `$0`.

### Input Map

| Step | Category | Mobile Buckets / Controls | `"Not sure"` Fallback (Labeled in UI) |
| :--- | :--- | :--- | :--- |
| **0. Triage** | Household Counter (multi-select) | `Mortgage`, `Auto Loan(s)`, `Credit Card Balance`, `Student Loans`, `HELOC`, `Cash / Emergency Savings` | Only selected modules render in Steps 1–2. Bills (Step 3) always render. |
| **1A. Savings** | Cash balance + Where it sits | **Balance:** `<$2k`, `$2k–$5k`, `$5k–$15k`, `$15k–$30k`, `$30k–$60k`, `$60k+`<br>**Location:** `Big national / local bank`, `High-yield online bank`, `Mix of both`, `Not sure` | `"Not sure"` assumes FDIC National Savings Rate (`0.38%`). `"Mix of both"` applies formula to `50%` of balance. |
| **1B. Credit Cards** | Carried monthly balance + Rough APR | **Balance:** `$0 / Paid in full`, `$1k–$3k`, `$3k–$7k`, `$7k–$15k`, `$15k–$25k`, `$25k+`<br>**APR:** `<18%`, `18–22%`, `22–26%`, `26%+`, `Not sure` | `"Not sure"` uses Federal Reserve G.19 national average credit card APR (`21.19%`). |
| **2A. Mortgage** | Remaining balance + Rough rate | **Balance:** `<$150k`, `$150k–$300k`, `$300k–$500k`, `$500k–$750k`, `$750k+`<br>**Rate:** `<4.5%`, `4.5–5.9%`, `6.0–6.9%`, `7.0–7.75%`, `7.75%+`, `ARM / Not sure` | If `r_low < PMMS + 0.75%` → `$0` leak + **Locked Door Verified** badge. If `ARM / Not sure` → Priority Risk Alert (no invented dollar leak). |
| **2B. Auto Loans** | Total financed balance + Rough APR | **Balance:** `<$10k`, `$10k–$20k`, `$20k–$35k`, `$35k–$50k`, `$50k+`<br>**APR:** `<5%`, `5–7.5%`, `7.5–10%`, `10–14%`, `14%+`, `Not sure` | `"Not sure"` uses Fed G.19 60-month new auto rate (`7.54%`). |
| **2C. HELOC** | Drawn balance + Rough rate | **Balance:** `<$15k`, `$15k–$35k`, `$35k–$75k`, `$75k+`<br>**Rate:** `<8%`, `8–9.5%`, `9.5%+`, `Not sure` | `"Not sure"` uses `Bank Prime + 0.50%` (labeled). |
| **2D. Student Loans** | Balance + Type + Rough APR | **Balance:** `<$15k`, `$15k–$35k`, `$35k–$75k`, `$75k+`<br>**Type:** `Federal`, `Private`, `Both / Not sure`<br>**APR:** `<5%`, `5–7%`, `7–9%`, `9%+`, `Not sure` | `"Not sure"` uses Federal Student Aid blended rate. **Federal Protection Shield:** never recommend private refi for Federal loans without explicit warning. |
| **3A. Insurance** | Years since shopped + Monthly spend | **Shopped:** `<1 yr`, `1–2 yrs`, `3–4 yrs`, `5+ yrs / Never`<br>**Monthly:** `<$150`, `$150–$250`, `$250–$400`, `$400+`, `Not sure` | `"Not sure"` uses BLS Consumer Expenditure Survey vehicle/home insurance benchmark. |
| **3B. Phone & Internet** | Lines + Monthly Cell + Monthly Internet | **Lines:** `1`, `2`, `3`, `4+`<br>**Cell:** `<$60`, `$60–$110`, `$110–$160`, `$160–$220`, `$220+`<br>**Internet:** `<$55`, `$55–$80`, `$80–$110`, `$110+` | Compared against published national average & value-plan benchmarks. |
| **3C. Subscriptions** | Rough count of recurring services | `0–3`, `4–7`, `8–12`, `13+`, `No idea` | Conservative trim estimate (1–4 unused services × published avg per-service cost). |

### Leak Formulas (All Ranges, Visible Math)

1. **Savings Yield Gap (`Rate-Math`):**
   * `Low = B_low × max(0, HYSA_low - current_yield_assumed)`
   * `High = B_high × max(0, HYSA_high - current_yield_assumed)`
   * *Note:* `0` if already in High-Yield Online Bank. Reminds user interest is taxable.
2. **Credit Card Interest (`Rate-Math`):**
   * Ranked on conservative 12-month 0% transfer net savings (minus `3%–5%` transfer fee):
   * `Low = max(0, B_low × (r_low - 0.05))`
   * `High = max(0, B_high × (r_high - 0.03))`
   * *Guardrail:* Only saves money if new charges stop and balance is paid down before promo ends; requires qualifying credit.
3. **Mortgage Refinance Check (`Rate-Math`):**
   * Applies ONLY if `r_low >= PMMS_30yr + 0.75%`.
   * Uses standard monthly amortization `M(P, r, n)` with **same remaining term `n = 300` months** (prevents 30-year reset illusion), minus amortized closing costs (`2%–3%` of balance over 3–5 yrs):
   * `Low = max(0, 12 × (M(B_low, r_low, 300) - M(B_low, PMMS_30yr, 300)) - (B_low × 0.03 / 3))`
   * `High = max(0, 12 × (M(B_high, r_high, 300) - M(B_high, PMMS_30yr, 300)) - (B_high × 0.02 / 5))`
4. **Auto Loan Refinance (`Rate-Math`):**
   * Applies if `r_low > Fed_G19_auto_60mo + 1.0%`. Uses `n = 48` months remaining:
   * `Low = 12 × max(0, M(B_low, r_low, 48) - M(B_low, auto_target_high, 48))`
   * `High = 12 × max(0, M(B_high, r_high, 48) - M(B_high, auto_target_low, 48))`
5. **HELOC Variable-Rate Leak (`Rate-Math` + Open Window Alert):**
   * `Low / High = B_[low|high] × max(0, r_[low|high] - (Bank_Prime + 0.25%))`
   * Also displays **Fed Hike Sensitivity**: *"Every +0.25% Fed hike adds ~$X–$Y/yr to this balance."*
6. **Student Loans (`Rate-Math`):**
   * **Federal:** Show safe `0.25%` autopay discount (`B × 0.0025`) only; flag `federalProtectionWarning: true`.
   * **Private:** If `r_low > bench_student_refi + 1.0%`, `B × (r - bench_student_refi)`.
7. **Insurance Loyalty Tax (`Spend-Gap Audit`):**
   * Applies if `years_since_shopped >= 2`.
   * `Low / High = (Monthly_[low|high] × 12) × [bench_switch_pct_low, bench_switch_pct_high]` (conservatively capped at `5%–15%` from published switching study).
8. **Wireless & Internet (`Spend-Gap Audit`):**
   * Wireless: `12 × max(0, User_Monthly - (Lines × Value_Plan_Benchmark))`
   * Internet: `12 × max(0, User_Monthly - Broadband_Target_Range)`
9. **Subscriptions (`Spend-Gap Audit`):**
   * Applies if count ≥ `4–7` or `No idea`.
   * `12 × [Cuts_low × Avg_Sub_Cost, Cuts_high × Avg_Sub_Cost]` (`4–7` → 1–2 cuts; `8–12` → 2–3 cuts; `13+/No idea` → 2–4 cuts).

---

## 3. Benchmark Config Schema & Public Sources

Store all benchmarks in **one static, typed file**: `src/data/benchmarks.ts` (bundled at build time—zero client network calls).

### Required Schema Per Entry
* `id`: string
* `label`: string
* `value`: `number | { low: number; high: number }` (store all percentages as decimals, e.g., `0.0723`, enforced by unit tests)
* `unit`: `"percent_apr" | "percent_apy" | "usd_monthly" | "usd_annual" | "percent_share"`
* `asOfDate`: ISO `YYYY-MM-DD`
* `sourceName`: string (shown inline as `"as of <date>, <sourceName>"`)
* `sourceSeriesId`: string (e.g., `FRED: SNDR`)
* `sourceUrl`: official `https://` URL
* `refreshCadence`: `"weekly" | "monthly" | "quarterly" | "annually"`
* `notes`: scope string

Include top-level `meta: { schemaVersion, lastReviewedDate, nextScheduledReviewDate, staleAfterDays: 45 }`.

### Public Sources (Verified Dec 2026)

| Key | Public Source & Series | Verified Value (Dec 2026) | Refresh |
| :--- | :--- | :--- | :--- |
| `mortgage_30yr_fixed` | Freddie Mac PMMS (`freddiemac.com/pmms`) | `0.0723` (Dec 10, 2026) | Monthly |
| `mortgage_15yr_fixed` | Freddie Mac PMMS (`freddiemac.com/pmms`) | `0.0651` (Dec 10, 2026) | Monthly |
| `savings_national_avg` | FDIC National Rates (`FRED: SNDR`) | `0.0038` (Oct 2026) | Monthly |
| `checking_interest_avg` | FDIC National Rates (Interest Checking) | `0.0007` (Oct 2026) | Monthly |
| `hysa_competitive_range` | Anchored to Fed Funds Target Range (`FRED: EFFR` minus 0.50%–0.00%) | `{ low: 0.035, high: 0.040 }` (Dec 9, 2026) | Post-FOMC |
| `credit_card_avg_apr` | Federal Reserve G.19 (`FRED: TERMCBCCALLNS`) | `0.2119` (Aug 2026) | Quarterly |
| `auto_loan_60mo_avg` | Federal Reserve G.19 (`FRED: RIFLPBCIANM60NM`) | `0.0754` (Aug 2026) | Quarterly |
| `bank_prime_rate` | Federal Reserve H.15 (`FRED: DPRIME`) | `0.0700`–`0.0725` (Dec 2026) | Post-FOMC |
| `student_loan_federal` | Federal Student Aid (`studentaid.gov`) | Undergrad `0.0652`, Grad `0.0807` (2026–27) | Annually (Jul 1) |
| `household_auto_ins_avg` | BLS Consumer Expenditure Survey (`bls.gov/cex`) | 2025 CEX (released Oct 29, 2026) | Annually |
| `insurance_switch_range` | Published switching survey (Consumer Reports / J.D. Power, cited by year) | `{ low: 0.05, high: 0.15 }` cap | Annually |
| `wireless_plan_benchmark` | J.D. Power U.S. Wireless Study vs. value-plan floor | `$141/mo` avg; value floor `$25–$40/line` | Annually |
| `broadband_benchmark` | BLS CEX / FCC Broadband Facts median | `{ low: 60, high: 75 }` USD/mo | Annually |
| `subscription_unit_cost` | Deloitte Digital Media Trends / BLS | `{ low: 12, high: 18 }` USD/service/mo | Annually |

---

## 4. Mobile Flow, Brand Tokens & Copy Tone

### Brand & WCAG AA Tokens
* **Background:** `#1c1c1c` (black slate) | **Elevated Card:** `#262626` | **Border:** `#333333`
* **Accent:** `#c8a656` (warm gold) for serif headings, active chip borders, progress bar, and primary CTA buttons.
* **CRITICAL CONTRAST RULE:** Primary gold buttons (`#c8a656` bg) **MUST use `#1c1c1c` dark slate bold text** (~7.3:1 AAA). Never use white text on gold (~2.3:1 fails AA).
* **Touch Targets:** Minimum `48px × 48px` on all chips and buttons.

### 5-Screen Flow
1. **Screen 0 (Welcome & Triage):** DL monogram + `"Erase Data"` button, privacy badge (*"100% Private: Zero data leaves this browser"*), multi-select household chips, CTA `"Start My 3-Min Check →"`.
2. **Screen 1 (Cash & Credit Cards):** Sticky progress bar (`2 of 4`) + live `"Est. Leaks So Far"` pill; Savings balance/location + Credit card balance/APR.
3. **Screen 2 (Big Loans — Dynamic):** Renders ONLY the loans selected in Triage (Mortgage, Auto, HELOC, Student Loans).
4. **Screen 3 (Monthly Bills & Loyalty Tax):** Insurance (years since shopped + spend), Cell (lines + spend), Internet, Subscriptions count.
5. **Screen 4 (Results — Your Bank of Dad Plan):**
   * Headline **Estimated Annual Leak Range** (sum of Top 3 only) in gold serif.
   * **Locked Door vs. Open Window** status badges (celebrating fixed/below-market loans).
   * **Top 3 Likely Leaks** ranked cards, each with:
     * Dollar range + plain-English 2-sentence summary
     * Expandable **Show Math & Sources** drawer (shows exact formula, assumptions, and `"as of <date>, source"`)
     * Expandable **15-Minute Action Plan** drawer (What to check, word-for-word call script, what "good" looks like)
   * Collapsible `"Other smaller leaks"` drawer.
   * Action buttons: **Print / Save PDF Plan**, **Add 90-Day Recheck (.ics)**, **Edit Answers**, **Erase My Answers**, and **Share `/rate-audit` with another dad**.

### Copy Tone
* Calm, direct, paramedic-triage framing—zero guilt, zero hype.
* Short, natural speakerphone scripts dads will actually say.
* Tagline `"Building Wealth. Securing Legacy."` in the print-plan header and app footer.

---

## 5. V1 Scope vs. V2 Scope

### V1 Scope (Ship Now)
* Update `/rate-audit/thank-you` (`noindex`) with primary CTA to `/rate-audit/app`.
* Build `/rate-audit/app` (`noindex`, isolated layout with **zero analytics, zero cookies, zero outbound requests**).
* 4-step mobile wizard + Results Dashboard + Locked Door badges.
* Pure TS calculation engine for all 9 modules + `benchmarks.ts` + `actionPlans.ts`.
* Opt-in `localStorage` save + 1-tap `"Erase my answers"` wipe.
* `@media print` 1-page ink-friendly Kitchen-Table Action Plan.
* Client-side 90-day `.ics` calendar reminder download (`Blob`).
* Full Vitest unit test suite covering every formula and edge case.

### V2 Scope (Post-Validation)
* Exact-number override toggle (`"I know my exact APR/balance"`).
* Spouse-shareable redacted print toggle (`"Hide raw balances"`).
* Interactive `"What if the Fed moves ±0.50%?"` stress-test slider.
* Automated monthly FRED benchmark PR script.
* Optional post-v1 links to `/resources` once trust and completion rates are proven.

---

## 6. Next.js File & Test Plan

### File Structure (`RyanFSpack/dad-ledger`)
```text
src/
├── app/rate-audit/
│   ├── thank-you/page.tsx               # noindex; CTA to /rate-audit/app
│   └── app/
│       ├── layout.tsx                   # noindex; dark slate shell; ZERO analytics/cookies
│       ├── page.tsx                     # Server wrapper -> client AuditWizard
│       └── print.css                    # @media print rules
├── data/
│   ├── benchmarks.ts                    # Dated, cited public benchmarks
│   ├── buckets.ts                       # [low, high] bucket mappings
│   └── actionPlans.ts                   # 15-min checklists & call scripts
├── lib/rate-audit/
│   ├── types.ts                         # Strict TS types
│   ├── math.ts                          # Amortization M(P,r,n), clamping, formatters
│   ├── calculators.ts                   # 9 pure leak functions
│   ├── ranker.ts                        # Top 3 ranker + Locked Door / Open Window shield
│   ├── storage.ts                       # Safe localStorage wrapper + erase
│   └── icsGenerator.ts                  # RFC 5545 90-day .ics Blob generator
├── components/rate-audit/
│   ├── AuditWizard.tsx                  # useReducer state controller
│   ├── StickyProgressHeader.tsx
│   ├── StepTriage.tsx
│   ├── StepCashAndCards.tsx
│   ├── StepBigLoans.tsx
│   ├── StepMonthlyBills.tsx
│   ├── ResultsDashboard.tsx
│   ├── LeakCard.tsx                     # Expandable Math & Script drawers
│   ├── LockedDoorBadges.tsx
│   ├── PrintPlanView.tsx
│   └── ChipSelector.tsx                 # WCAG AA accessible tile selector
└── __tests__/rate-audit/
    ├── math.test.ts
    ├── calculators.test.ts
    ├── ranker.test.ts
    ├── benchmarks.test.ts
    └── icsGenerator.test.ts
```

### Mandatory Unit Tests (Vitest)
1. **`math.test.ts`:** Amortization accuracy, `0%` APR safe handling, negative clamping to `0`.
2. **`calculators.test.ts`:** All 9 modules tested for typical input, `"Not sure"` fallback (`usedFallback: true`), no-leak guardrails (`4.5%` mortgage → `$0` + `locked_door`), invariant `0 <= low <= high` across all buckets, Federal student loan `federalProtectionWarning: true`.
3. **`ranker.test.ts`:** Descending midpoint sort (Rate-Math breaks ties over Spend-Gap), 0-leak household state, `< 3` leaks state.
4. **`benchmarks.test.ts`:** Every entry has non-empty `sourceName`, `https://` `sourceUrl`, valid ISO `asOfDate`, and decimal rate bounds (`0 < rate < 0.5`).
5. **`icsGenerator.test.ts`:** Valid `BEGIN:VCALENDAR` structure, `DTSTART` = today + 90 days, includes `/rate-audit/app`.

---

## 7. Risks, Compliance & Privacy Guardrails

* **Educational Only (Not Financial Advice):** Use conditional/illustrative copy everywhere (*"For illustration, moving..."*). Display clear disclaimer on Screen 0, Screen 4, and print footer. No product/brand names or affiliate links in v1.
* **No Inflated Totals:** Headline range sums **Top 3 leaks only**, never all 9 combined. Tag Rate-Math vs. Loyalty-Tax Audits distinctly.
* **No 30-Year Refi Illusion:** Compare like-for-like remaining terms (`25 yrs vs. 25 yrs`) and subtract amortized closing costs (`2%–3%`).
* **Federal Student Loan Shield:** Never suggest private refinancing for Federal loans without warning about forfeiting PSLF/IDR protections.
* **Zero Analytics / Zero Cookies Verification:** Inspect root `src/app/layout.tsx` before launch. Use Next.js Route Groups or a pathname guard so GA4, Vercel Analytics, and Kajabi scripts **do not mount** on `/rate-audit/app`. Verify `0` cookies and `0` third-party network calls in DevTools.
* **Soft Gate Leakage:** Add a subtle footer note for passed-along links (*"Got this from a friend? Get the weekly Bank of Dad Brief at dadledger.com/rate-audit"*).

---

## 8. Execution Plan for `grokbot` + Gemini Free API (Antigravity)

Because you are already using **Gemini via the free API**, do **NOT** send this entire app as one giant monolithic prompt—that risks hitting free-tier token/time limits or producing an untested mega-PR. Instead, have `grokbot` act as a **low-token dispatcher** and fire **3 small, sequential Antigravity jobs** (each taking ~200–400 tokens on `grokbot`'s side).

### Token-Saving Dispatch Rules for `grokbot`
1. **Save this file** into the repo at `/docs/rate-audit-app-plan-v1.md` first.
2. **Never paste repo files into `grokbot`'s prompt.** Tell Antigravity (`antigravity-preview-09-2026`, `background: true`, `--stream=false --output-format json`) to read `/docs/rate-audit-app-plan-v1.md` directly inside Google's cloud sandbox.
3. **Poll via plain shell script** (0 LLM tokens on `grokbot`) and require Antigravity to return only a 5-key JSON receipt: `{ status, pr_url, files_changed, tests_passed, notes }`.
4. **One PR per milestone** so Vercel builds a live Preview URL for Ryan to test on his phone before merging.

### The 3-Job Build Sequence

#### Job A — Data, Math Engine & Unit Tests (Pure TypeScript, Zero UI)
* **Branch:** `feat/rate-audit-engine`
* **Prompt for Gemini/Antigravity:**
  > Read `/docs/rate-audit-app-plan-v1.md` (Sections 2, 3, and 6). Build `src/data/benchmarks.ts`, `src/data/buckets.ts`, `src/data/actionPlans.ts`, and all pure TypeScript modules under `src/lib/rate-audit/` (`types.ts`, `math.ts`, `calculators.ts`, `ranker.ts`, `storage.ts`, `icsGenerator.ts`). Write full Vitest unit tests under `src/__tests__/rate-audit/` covering every requirement in Section 6. Run `npm test` and `npm run typecheck` until 100% pass. Open a PR against `main` and return the JSON receipt.
* **Why split this first:** Guarantees 100% verified financial math and clean TypeScript types before any React UI is written.

#### Job B — Isolated Route, Mobile Wizard & Results UI
* **Branch:** `feat/rate-audit-ui` (branched off `main` after Job A merges)
* **Prompt for Gemini/Antigravity:**
  > Read `/docs/rate-audit-app-plan-v1.md` (Sections 4, 5, 6, and 7). Inspect `src/app/layout.tsx` to ensure zero analytics, cookies, or third-party scripts mount on `/rate-audit/app`. Build `/rate-audit/app/layout.tsx` (`noindex`), `/rate-audit/app/page.tsx`, and all components under `src/components/rate-audit/` using the exact brand palette (`#1c1c1c` slate, `#c8a656` gold, dark slate `#1c1c1c` text on gold buttons for WCAG AA, `48px` min touch targets). Update `/rate-audit/thank-you/page.tsx` with the primary CTA to `/rate-audit/app`. Run `npm run typecheck && npm run build`. Open a PR against `main` and return the JSON receipt.

#### Job C — Print Plan, Accessibility & Privacy Audit Pass
* **Branch:** `feat/rate-audit-print-polish` (branched off `main` after Job B merges)
* **Prompt for Gemini/Antigravity:**
  > Read `/docs/rate-audit-app-plan-v1.md` (Sections 4, 5, and 7). Add `src/app/rate-audit/app/print.css` and `PrintPlanView.tsx` so printing/saving as PDF produces a clean, ink-friendly 1-page Kitchen-Table Action Plan. Verify keyboard navigation, `aria-expanded` drawers, `noindex` meta tags, and zero analytics/cookie leakage on `/rate-audit/app`. Run `npm test && npm run build`. Open a PR against `main` and return the JSON receipt.

### Quick Verification Checklist for Ryan (On Your Phone via Vercel Preview)
* [ ] Complete the wizard on mobile in under 3 minutes using only thumbs.
* [ ] Test a `4.5%` mortgage and confirm it shows **"Locked Door Verified — Keep It"** (`$0` leak).
* [ ] Tap **Show Math & Sources** and confirm every number shows `"as of <date>, <source>"`.
* [ ] Tap **Print / Save PDF** and **Add 90-Day Recheck (.ics)** to confirm both work cleanly on iOS/Android.
* [ ] Tap **Erase My Answers** and refresh the page to confirm `localStorage` is completely wiped.