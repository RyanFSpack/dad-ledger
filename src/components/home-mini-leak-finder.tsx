"use client";

import Link from "next/link";
import { useState } from "react";
import {
  HOME_MINI_LEAK_BOXES,
  HOME_MINI_LEAK_CTA,
} from "@/data/homepage-copy";

export function HomeMiniLeakFinder() {
  const [checked, setChecked] = useState(() =>
    HOME_MINI_LEAK_BOXES.map(() => false),
  );
  const count = checked.filter(Boolean).length;
  const fill = `${(count / HOME_MINI_LEAK_BOXES.length) * 100}%`;

  return (
    <div className="mt-5">
      <div className="home-leak-pills">
        {HOME_MINI_LEAK_BOXES.map((label, index) => {
          const on = checked[index] ?? false;
          return (
            <button
              key={label}
              type="button"
              className={`home-leak-pill${on ? " is-on" : ""}`}
              aria-pressed={on}
              onClick={() => {
                const next = [...checked];
                next[index] = !on;
                setChecked(next);
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div
        className="home-leak-meter"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={3}
        aria-valuenow={count}
        aria-label={`Boxes checked: ${count} of 3`}
      >
        <div className="home-leak-meter-fill" style={{ width: fill }} />
      </div>
      <p className="home-num mt-3 text-sm font-semibold">{count} / 3</p>
      <p className="mt-4">
        <Link className="home-button home-button-brass" href="/rate-audit">
          {HOME_MINI_LEAK_CTA}
        </Link>
      </p>
    </div>
  );
}
