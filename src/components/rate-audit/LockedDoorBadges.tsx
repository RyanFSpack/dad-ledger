"use client";

import type { CSSProperties } from "react";
import { getLockedDoorDelayMs, getStaggerDelaySec } from "@/lib/rate-audit/motion";
import { useInView } from "@/lib/rate-audit/useInView";
import { useReducedMotion } from "@/lib/rate-audit/useReducedMotion";
import type { LeakModuleId, ShieldStatus } from "@/lib/rate-audit/types";

const MODULE_NAMES: Record<LeakModuleId, string> = {
  savings: "Cash / Emergency Savings",
  credit_cards: "Credit Cards",
  mortgage: "Mortgage",
  auto: "Auto Loans",
  heloc: "HELOC",
  student_loans: "Student Loans",
  insurance: "Insurance",
  wireless_internet: "Phone & Internet",
  subscriptions: "Subscriptions",
};

interface LockedDoorBadgesProps {
  shieldStatus: ShieldStatus;
  lockedDoors: LeakModuleId[];
  openWindows: LeakModuleId[];
}

export function LockedDoorBadges({
  shieldStatus,
  lockedDoors,
  openWindows,
}: LockedDoorBadgesProps) {
  const reducedMotion = useReducedMotion();
  const { ref, inView } = useInView<HTMLElement>({
    threshold: 0.15,
    once: true,
  });

  if (
    shieldStatus === "neutral" &&
    lockedDoors.length === 0 &&
    openWindows.length === 0
  ) {
    return null;
  }

  const isVisible = inView || reducedMotion;

  return (
    <section
      ref={ref}
      aria-label="Fixed vs. Variable Shield"
      className={`reveal-section rounded-xl border border-[#333333] bg-[#262626] p-4 ${
        isVisible ? "in" : ""
      }`}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2"
        style={{ "--reveal-delay": `${getStaggerDelaySec(0)}s` } as CSSProperties}
      >
        <h2 className="font-serif text-lg font-bold text-[#c8a656]">
          Fixed vs. Variable Shield
        </h2>
        <span className="rounded-full border border-[#333333] bg-[#1c1c1c] px-3 py-1 text-xs font-semibold text-[#e5e5e5]">
          {shieldStatus === "locked_door" && "Locked Door"}
          {shieldStatus === "open_window" && "Open Window"}
          {shieldStatus === "mixed" && "Locked Door + Open Window"}
          {shieldStatus === "neutral" && "Neutral"}
        </span>
      </div>

      <div
        className="mt-3 flex flex-wrap gap-2"
        style={{ "--reveal-delay": `${getStaggerDelaySec(1)}s` } as CSSProperties}
      >
        {lockedDoors.map((id, index) => (
          <span
            key={`locked-${id}`}
            className={`badge-pop inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/60 bg-emerald-950/60 px-3 py-1.5 text-xs font-semibold text-emerald-200 ${
              isVisible ? "in" : ""
            }`}
            style={
              {
                "--badge-delay": `${getLockedDoorDelayMs(index)}ms`,
              } as CSSProperties
            }
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="7" width="10" height="7" rx="1.5" />
              <path d="M5 7V5a3 3 0 0 1 6 0v2" />
            </svg>
            {MODULE_NAMES[id]}: Locked Door Verified — Keep It
          </span>
        ))}
        {openWindows.map((id, index) => (
          <span
            key={`open-${id}`}
            className={`badge-pop inline-flex items-center gap-1.5 rounded-lg border border-[#c8a656]/60 bg-[#c8a656]/15 px-3 py-1.5 text-xs font-semibold text-[#f3d999] ${
              isVisible ? "in" : ""
            }`}
            style={
              {
                "--badge-delay": `${getLockedDoorDelayMs(lockedDoors.length + index)}ms`,
              } as CSSProperties
            }
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2.5" y="2.5" width="11" height="11" rx="1.5" />
              <path d="M8 2.5v11M2.5 8h11" />
            </svg>
            {MODULE_NAMES[id]}: Open Window
          </span>
        ))}
      </div>
    </section>
  );
}
