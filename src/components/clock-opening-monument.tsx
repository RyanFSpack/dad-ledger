"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { formatClockUsd, openingContrast } from "@/lib/compounding-clock";

export function ClockOpeningMonument() {
  const contrast = openingContrast();
  const delayedPercent =
    contrast.birthBalance === 0
      ? 0
      : (contrast.delayedBalance / contrast.birthBalance) * 100;
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [risen, setRisen] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) {
      return;
    }

    const armFrame = window.requestAnimationFrame(() => {
      setArmed(true);
    });
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setRisen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(node);

    return () => {
      window.cancelAnimationFrame(armFrame);
      observer.disconnect();
    };
  }, []);

  const monumentClass = [
    "cc-monument",
    armed ? "cc-monument-armed" : "",
    risen ? "is-risen" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={ref} className={monumentClass}>
      <p className="cc-monument-kicker">Annual compounding</p>
      <div className="cc-monument-bars">
        <figure className="cc-monument-col">
          <p className="cc-num cc-monument-figure">
            {formatClockUsd(contrast.birthDisplay)}
          </p>
          <div className="cc-monument-shaft">
            <div
              className="cc-monument-bar cc-monument-bar-birth"
              style={{ "--cc-bar-h": "100%" } as CSSProperties}
            />
          </div>
          <figcaption>$1,000 at birth → age 65</figcaption>
        </figure>
        <figure className="cc-monument-col">
          <p className="cc-num cc-monument-figure cc-monument-figure-muted">
            {formatClockUsd(contrast.delayedDisplay)}
          </p>
          <div className="cc-monument-shaft">
            <div
              className="cc-monument-bar cc-monument-bar-delayed"
              style={{ "--cc-bar-h": `${delayedPercent}%` } as CSSProperties}
            />
          </div>
          <figcaption>$1,000 at age 25 → age 65</figcaption>
        </figure>
      </div>
      <p className="cc-num cc-monument-ratio">
        {contrast.ratioDisplay}× larger. Same $1,000.
      </p>
    </div>
  );
}
