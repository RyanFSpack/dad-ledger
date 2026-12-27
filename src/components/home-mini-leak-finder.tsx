"use client";

import Link from "next/link";
import { useState } from "react";
import {
  HOME_MINI_LEAK_BOXES,
  HOME_MINI_LEAK_CTA,
  HOME_MINI_LEAK_HEADING,
} from "@/data/homepage-copy";

export function HomeMiniLeakFinder() {
  const [checked, setChecked] = useState(() =>
    HOME_MINI_LEAK_BOXES.map(() => false),
  );
  const count = checked.filter(Boolean).length;

  return (
    <div className="mt-5 border-t border-[rgba(212,175,55,0.45)] pt-5">
      <h3 className="home-display text-xl">{HOME_MINI_LEAK_HEADING}</h3>
      <ul className="mt-3 space-y-1">
        {HOME_MINI_LEAK_BOXES.map((label, index) => (
          <li key={label}>
            <label className="home-check">
              <input
                type="checkbox"
                checked={checked[index] ?? false}
                onChange={(event) => {
                  const next = [...checked];
                  next[index] = event.target.checked;
                  setChecked(next);
                }}
              />
              <span>{label}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="home-num mt-3 text-sm font-semibold">
        Boxes checked: {count} of 3
      </p>
      <p className="mt-4">
        <Link className="home-button home-button-brass" href="/rate-audit">
          {HOME_MINI_LEAK_CTA}
        </Link>
      </p>
    </div>
  );
}
