"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { formatUsdRange, normalizeRange } from "@/lib/rate-audit/math";
import {
  COUNT_UP_DURATION_MS,
  interpolateRange,
} from "@/lib/rate-audit/motion";
import { useInView } from "@/lib/rate-audit/useInView";
import { useReducedMotion } from "@/lib/rate-audit/useReducedMotion";
import type { NumericRange } from "@/lib/rate-audit/types";

interface CountUpProps {
  low: number;
  high: number;
  suffix?: string;
  unverified?: boolean;
  active?: boolean;
  className?: string;
}

export function CountUp({
  low,
  high,
  suffix = "",
  unverified = false,
  active,
  className,
}: CountUpProps) {
  const reducedMotion = useReducedMotion();
  const { ref, inView } = useInView<HTMLSpanElement>({
    threshold: 0.15,
    once: true,
  });

  const target = useMemo(() => normalizeRange(low, high), [low, high]);
  const targetKey = `${target.low}-${target.high}`;
  const finalFormatted = `${formatUsdRange(target.low, target.high)}${suffix}`;

  const [animated, setAnimated] = useState<{
    key: string;
    range: NumericRange;
    settled: boolean;
  } | null>(null);
  const animatedKeyRef = useRef<string | null>(null);

  const shouldStart = active !== undefined ? active : inView;

  useEffect(() => {
    if (
      unverified ||
      reducedMotion ||
      !shouldStart ||
      (target.low === 0 && target.high === 0)
    ) {
      return;
    }

    if (animatedKeyRef.current === targetKey) {
      return;
    }
    animatedKeyRef.current = targetKey;

    let rafId = 0;
    let startTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) {
        startTime = now;
      }
      const elapsed = now - startTime;
      const k = Math.min(1, elapsed / COUNT_UP_DURATION_MS);
      const nextRange =
        k >= 1 ? target : interpolateRange(target.low, target.high, k);

      setAnimated({ key: targetKey, range: nextRange, settled: k >= 1 });

      if (k < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [unverified, reducedMotion, shouldStart, targetKey, target]);

  if (unverified) {
    return <span className={className}>Not enough verified data</span>;
  }

  const isCurrentKey = !reducedMotion && animated?.key === targetKey;
  const activeRange = isCurrentKey ? animated.range : target;
  const showGlow = isCurrentKey && animated.settled;
  const liveFormatted = `${formatUsdRange(activeRange.low, activeRange.high)}${suffix}`;

  return (
    <span
      ref={ref}
      className={[className, showGlow ? "countup-glow" : ""]
        .filter(Boolean)
        .join(" ")}
      aria-label={finalFormatted}
    >
      <span aria-hidden="true" className="countup-live">
        {liveFormatted}
      </span>
      <span aria-hidden="true" className="countup-final hidden">
        {finalFormatted}
      </span>
    </span>
  );
}
