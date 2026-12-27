"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  HOME_HERO_CLOCK_LINK,
  HOME_HERO_SLIDER_LABEL,
} from "@/data/homepage-copy";
import {
  CLOCK_DEFAULT_MONTHLY,
  COMPOUNDING_CLOCK_PATH,
  HERO_START_AGE_DEFAULT,
  HERO_START_AGE_MAX,
  HERO_START_AGE_MIN,
  clampHeroStartAge,
  contrastForStartAge,
  formatClockUsd,
} from "@/lib/compounding-clock";

function clockHref(age: number): string {
  return `${COMPOUNDING_CLOCK_PATH}?age=${age}&monthly=${CLOCK_DEFAULT_MONTHLY}`;
}

function formatRatio(value: number): string {
  return `${value.toFixed(1)}×`;
}

export function HomeHeroStage({
  initialAge = HERO_START_AGE_DEFAULT,
}: {
  initialAge?: number;
}) {
  const start = contrastForStartAge(initialAge);
  const [age, setAge] = useState(start.startAge);
  const contrast = useMemo(() => contrastForStartAge(age), [age]);
  const [shownDollars, setShownDollars] = useState(contrast.delayedDisplay);
  const [shownRatio, setShownRatio] = useState(contrast.ratioDisplay);
  const dollarsRef = useRef(contrast.delayedDisplay);
  const ratioRef = useRef(contrast.ratioDisplay);

  useEffect(() => {
    dollarsRef.current = shownDollars;
  }, [shownDollars]);

  useEffect(() => {
    ratioRef.current = shownRatio;
  }, [shownRatio]);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frame = 0;
    if (reduceMotion) {
      frame = window.requestAnimationFrame(() => {
        setShownDollars(contrast.delayedDisplay);
        setShownRatio(contrast.ratioDisplay);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const tick = () => {
      const nextDollars =
        dollarsRef.current + (contrast.delayedDisplay - dollarsRef.current) * 0.18;
      const nextRatio =
        ratioRef.current + (contrast.ratioDisplay - ratioRef.current) * 0.18;
      const dollarsDone = Math.abs(contrast.delayedDisplay - nextDollars) < 0.6;
      const ratioDone = Math.abs(contrast.ratioDisplay - nextRatio) < 0.02;
      setShownDollars(dollarsDone ? contrast.delayedDisplay : nextDollars);
      setShownRatio(ratioDone ? contrast.ratioDisplay : nextRatio);
      if (!dollarsDone || !ratioDone) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [contrast.delayedDisplay, contrast.ratioDisplay]);

  return (
    <div className="home-hero-stage">
      <div className="home-hero-bars" aria-hidden="false">
        <figure className="home-hero-col">
          <p className="home-num home-hero-figure">{formatClockUsd(contrast.birthDisplay)}</p>
          <div className="home-hero-shaft">
            <div className="home-hero-bar home-hero-bar-birth" style={{ height: "100%" }} />
          </div>
          <figcaption>Birth</figcaption>
        </figure>
        <figure className="home-hero-col">
          <p className="home-num home-hero-figure home-hero-figure-live">
            {formatClockUsd(shownDollars)}
          </p>
          <div className="home-hero-shaft">
            <div
              className="home-hero-bar home-hero-bar-age"
              style={{ height: `${contrast.barPercent}%` }}
            />
          </div>
          <figcaption>Age {age}</figcaption>
        </figure>
      </div>

      <p className="home-num home-hero-ratio">{formatRatio(shownRatio)} larger</p>

      <noscript>
        <p className="home-num">
          $1,000 at birth → {formatClockUsd(start.birthDisplay)} at age 65. $1,000
          at age {start.startAge} → {formatClockUsd(start.delayedDisplay)} at age
          65. {formatRatio(start.ratioDisplay)} larger.
        </p>
      </noscript>

      <label className="home-hero-slider">
        <span>{HOME_HERO_SLIDER_LABEL}</span>
        <input
          type="range"
          min={HERO_START_AGE_MIN}
          max={HERO_START_AGE_MAX}
          step={1}
          value={age}
          aria-valuemin={HERO_START_AGE_MIN}
          aria-valuemax={HERO_START_AGE_MAX}
          aria-valuenow={age}
          aria-valuetext={`Starting age ${age}`}
          onChange={(event) => {
            setAge(clampHeroStartAge(Number(event.target.value)));
          }}
        />
      </label>

      <p className="mt-4">
        <Link className="home-text-link font-semibold" href={clockHref(age)}>
          {HOME_HERO_CLOCK_LINK}
        </Link>
      </p>
    </div>
  );
}
