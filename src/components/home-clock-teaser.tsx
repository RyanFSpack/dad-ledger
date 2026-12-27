"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { HOME_TEASER_LINK } from "@/data/homepage-copy";
import {
  CLOCK_AGE_MAX,
  CLOCK_AGE_MIN,
  CLOCK_DEFAULT_AGE,
  CLOCK_DEFAULT_MONTHLY,
  CLOCK_MONTHLY_MAX,
  CLOCK_MONTHLY_MIN,
  CLOCK_MONTHLY_STEP,
  COMPOUNDING_CLOCK_PATH,
  clampClockAge,
  clampClockMonthly,
  defaultClockInputs,
  formatClockUsd,
  snapshotClock,
} from "@/lib/compounding-clock";

function clockHref(age: number, monthly: number): string {
  return `${COMPOUNDING_CLOCK_PATH}?age=${age}&monthly=${monthly}`;
}

export function HomeClockTeaser({
  initialAge = CLOCK_DEFAULT_AGE,
  initialMonthly = CLOCK_DEFAULT_MONTHLY,
  initialAmount,
}: {
  initialAge?: number;
  initialMonthly?: number;
  initialAmount: string;
}) {
  const [age, setAge] = useState(initialAge);
  const [monthly, setMonthly] = useState(initialMonthly);

  const amount = useMemo(() => {
    const snapshot = snapshotClock(
      defaultClockInputs({ startAge: age, monthly }),
    );
    return formatClockUsd(snapshot.at65.balance);
  }, [age, monthly]);

  const href = clockHref(age, monthly);
  const displayAmount = amount || initialAmount;

  return (
    <div className="mt-8 max-w-2xl">
      <p className="text-lg leading-relaxed text-slate-100">
        If I start at age{" "}
        <label className="home-teaser-field home-num">
          <span className="sr-only">Child&apos;s starting age</span>
          <input
            type="number"
            inputMode="numeric"
            min={CLOCK_AGE_MIN}
            max={CLOCK_AGE_MAX}
            step={1}
            value={age}
            onChange={(event) => {
              setAge(clampClockAge(Number(event.target.value)));
            }}
          />
        </label>{" "}
        with $
        <label className="home-teaser-field home-num">
          <span className="sr-only">Monthly contribution through age 18</span>
          <input
            type="number"
            inputMode="numeric"
            min={CLOCK_MONTHLY_MIN}
            max={CLOCK_MONTHLY_MAX}
            step={CLOCK_MONTHLY_STEP}
            value={monthly}
            onChange={(event) => {
              setMonthly(clampClockMonthly(Number(event.target.value)));
            }}
          />
        </label>
        /mo, my kid hits{" "}
        <span className="home-num text-[#D4AF37]">{displayAmount}</span> by 65.
      </p>
      <p className="mt-4">
        <Link className="home-text-link font-semibold" href={href}>
          {HOME_TEASER_LINK}
        </Link>
      </p>
    </div>
  );
}
