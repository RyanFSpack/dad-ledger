"use client";

import { useEffect, useRef, useState } from "react";

function formatUsd(value: number): string {
  return Math.round(value).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function formatUsdExact(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function AnimatedNumber({
  value,
  format = "usd",
  className = "",
}: {
  value: number;
  format?: "usd" | "usd-exact";
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  const displayRef = useRef(value);
  const seenRef = useRef(false);
  const formatValue = format === "usd-exact" ? formatUsdExact : formatUsd;

  useEffect(() => {
    displayRef.current = display;
  }, [display]);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frame = 0;
    if (reduceMotion) {
      frame = window.requestAnimationFrame(() => {
        displayRef.current = value;
        setDisplay(value);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    let start = 0;
    const duration = 900;

    const run = (from: number) => {
      const tick = (now: number) => {
        if (start === 0) {
          start = now;
        }
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - t) ** 3;
        const next = from + (value - from) * eased;
        displayRef.current = next;
        setDisplay(next);
        if (t < 1) {
          frame = window.requestAnimationFrame(tick);
        }
      };
      frame = window.requestAnimationFrame(tick);
    };

    if (seenRef.current) {
      run(displayRef.current);
      return () => {
        window.cancelAnimationFrame(frame);
      };
    }

    frame = window.requestAnimationFrame(() => {
      if (!seenRef.current) {
        displayRef.current = value;
        setDisplay(value);
      }
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          seenRef.current = true;
          displayRef.current = 0;
          setDisplay(0);
          run(0);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className={`home-num ${className}`.trim()}>
      {formatValue(display)}
    </span>
  );
}
