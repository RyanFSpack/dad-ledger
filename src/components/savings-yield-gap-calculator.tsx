"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import {
  calculateSavingsYieldGap,
  clampApyPercent,
  clampMonthlyContribution,
  clampSavingsBalance,
  formatApyPercent,
  formatUsdExact,
  SAVINGS_YIELD_DEFAULTS,
  SAVINGS_YIELD_HORIZONS,
  type SavingsYieldHorizon,
} from "@/lib/savings-yield-gap";

function parseNumber(value: string): number {
  if (value.trim() === "") {
    return 0;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function SavingsYieldGapCalculator() {
  const balanceId = useId();
  const currentApyId = useId();
  const targetApyId = useId();
  const monthlyId = useId();
  const horizonId = useId();

  const [balance, setBalance] = useState(String(SAVINGS_YIELD_DEFAULTS.balance));
  const [currentApy, setCurrentApy] = useState(
    String(SAVINGS_YIELD_DEFAULTS.currentApyPercent),
  );
  const [targetApy, setTargetApy] = useState(
    String(SAVINGS_YIELD_DEFAULTS.targetApyPercent),
  );
  const [monthly, setMonthly] = useState(
    String(SAVINGS_YIELD_DEFAULTS.monthlyContribution),
  );
  const [years, setYears] = useState<SavingsYieldHorizon>(
    SAVINGS_YIELD_DEFAULTS.years,
  );

  const result = useMemo(
    () =>
      calculateSavingsYieldGap({
        balance: parseNumber(balance),
        currentApyPercent: parseNumber(currentApy),
        targetApyPercent: parseNumber(targetApy),
        monthlyContribution: parseNumber(monthly),
        years,
      }),
    [balance, currentApy, targetApy, monthly, years],
  );

  const maxEnding = Math.max(
    result.current.endingBalance,
    result.target.endingBalance,
    1,
  );
  const currentWidth = `${(result.current.endingBalance / maxEnding) * 100}%`;
  const targetWidth = `${(result.target.endingBalance / maxEnding) * 100}%`;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <form
        className="rounded-2xl border border-line bg-white p-5 sm:p-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 className="text-xl font-semibold tracking-tight">Your numbers</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Defaults use about 0.40% for a typical big-bank savings rate and 4.25%
          as a high-yield or Treasury comparison. Change them to match your
          statement.
        </p>

        <div className="mt-6 space-y-4">
          <label className="block" htmlFor={balanceId}>
            <span className="text-sm font-semibold">Current savings balance</span>
            <input
              id={balanceId}
              className="field mt-2"
              inputMode="decimal"
              min={0}
              name="balance"
              onBlur={() =>
                setBalance(String(clampSavingsBalance(parseNumber(balance))))
              }
              onChange={(event) => setBalance(event.target.value)}
              type="number"
              value={balance}
            />
          </label>

          <label className="block" htmlFor={currentApyId}>
            <span className="text-sm font-semibold">Current bank APY (%)</span>
            <input
              id={currentApyId}
              className="field mt-2"
              inputMode="decimal"
              min={0}
              max={20}
              name="currentApy"
              onBlur={() =>
                setCurrentApy(String(clampApyPercent(parseNumber(currentApy))))
              }
              onChange={(event) => setCurrentApy(event.target.value)}
              step="0.01"
              type="number"
              value={currentApy}
            />
          </label>

          <label className="block" htmlFor={targetApyId}>
            <span className="text-sm font-semibold">
              Target HYSA or Treasury APY (%)
            </span>
            <input
              id={targetApyId}
              className="field mt-2"
              inputMode="decimal"
              min={0}
              max={20}
              name="targetApy"
              onBlur={() =>
                setTargetApy(String(clampApyPercent(parseNumber(targetApy))))
              }
              onChange={(event) => setTargetApy(event.target.value)}
              step="0.01"
              type="number"
              value={targetApy}
            />
          </label>

          <label className="block" htmlFor={monthlyId}>
            <span className="text-sm font-semibold">
              Optional monthly contribution
            </span>
            <input
              id={monthlyId}
              className="field mt-2"
              inputMode="decimal"
              min={0}
              name="monthly"
              onBlur={() =>
                setMonthly(
                  String(clampMonthlyContribution(parseNumber(monthly))),
                )
              }
              onChange={(event) => setMonthly(event.target.value)}
              type="number"
              value={monthly}
            />
          </label>

          <fieldset>
            <legend className="text-sm font-semibold" id={horizonId}>
              Time horizon
            </legend>
            <div
              aria-labelledby={horizonId}
              className="mt-2 flex flex-wrap gap-2"
              role="radiogroup"
            >
              {SAVINGS_YIELD_HORIZONS.map((option) => {
                const selected = years === option;
                return (
                  <button
                    aria-checked={selected}
                    className={`button ${
                      selected ? "button-primary" : "button-secondary"
                    } px-4`}
                    key={option}
                    onClick={() => setYears(option)}
                    role="radio"
                    type="button"
                  >
                    {option} {option === 1 ? "year" : "years"}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </form>

      <div>
        <section
          aria-live="polite"
          className="rounded-2xl border border-line bg-white p-5 sm:p-6"
        >
          <p className="kicker">Yield gap</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Missed compounding on this cash
          </h2>
          <p className="mt-3 text-ink-soft">
            At {formatApyPercent(result.currentApyPercent)} versus{" "}
            {formatApyPercent(result.targetApyPercent)}, here is the interest
            difference. This is arithmetic, not a bank offer.
          </p>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-paper p-4">
              <dt className="text-sm font-semibold text-ink-soft">
                First-year gap
              </dt>
              <dd className="mt-1 text-3xl font-semibold tracking-tight">
                {formatUsdExact(result.annualGap)}
              </dd>
            </div>
            <div className="rounded-2xl bg-paper p-4">
              <dt className="text-sm font-semibold text-ink-soft">
                Gap after {result.years}{" "}
                {result.years === 1 ? "year" : "years"}
              </dt>
              <dd className="mt-1 text-3xl font-semibold tracking-tight text-accent">
                {formatUsdExact(result.horizonGap)}
              </dd>
            </div>
          </dl>

          <div className="mt-8 space-y-4">
            <div>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <p className="font-semibold">Stay at current APY</p>
                <p>{formatUsdExact(result.current.endingBalance)}</p>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-paper">
                <div
                  className="h-full rounded-full bg-ink-soft"
                  style={{ width: currentWidth }}
                />
              </div>
              <p className="mt-1 text-xs text-ink-soft">
                Interest earned: {formatUsdExact(result.current.interestEarned)}
              </p>
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <p className="font-semibold">Move to target APY</p>
                <p>{formatUsdExact(result.target.endingBalance)}</p>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-paper">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: targetWidth }}
                />
              </div>
              <p className="mt-1 text-xs text-ink-soft">
                Interest earned: {formatUsdExact(result.target.interestEarned)}
              </p>
            </div>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-ink-soft">
            Both paths start with {formatUsdExact(clampSavingsBalance(parseNumber(balance)))}{" "}
            and the same monthly deposit. The gap is the extra compounding at
            the higher yield. Taxes on interest are not included.
          </p>
        </section>

        <aside className="note mt-6 rounded-r-xl">
          <h2 className="text-lg font-semibold tracking-tight">
            Check the rest of the household ledger
          </h2>
          <p className="mt-2 text-ink-soft">
            If this gap is real on your statement, the free Rate &amp; Bill Check
            walks through savings, cards, and monthly bills in one printable
            page.
          </p>
          <p className="mt-4">
            <Link className="button button-primary" href="/rate-audit">
              Open the free Rate &amp; Bill Check
            </Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
