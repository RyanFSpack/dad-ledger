"use client";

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
  if (
    shieldStatus === "neutral" &&
    lockedDoors.length === 0 &&
    openWindows.length === 0
  ) {
    return null;
  }

  return (
    <section
      aria-label="Fixed vs. Variable Shield"
      className="rounded-xl border border-[#333333] bg-[#262626] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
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

      <div className="mt-3 flex flex-wrap gap-2">
        {lockedDoors.map((id) => (
          <span
            key={`locked-${id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/60 bg-emerald-950/60 px-3 py-1.5 text-xs font-semibold text-emerald-200"
          >
            {MODULE_NAMES[id]}: Locked Door Verified — Keep It
          </span>
        ))}
        {openWindows.map((id) => (
          <span
            key={`open-${id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#c8a656]/60 bg-[#c8a656]/15 px-3 py-1.5 text-xs font-semibold text-[#f3d999]"
          >
            {MODULE_NAMES[id]}: Open Window
          </span>
        ))}
      </div>
    </section>
  );
}
