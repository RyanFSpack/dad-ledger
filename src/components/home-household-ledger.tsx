"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatedNumber } from "@/components/animated-number";
import {
  HOME_LEDGER_BAR_LABEL,
  HOME_LEDGER_DRIFT_LABEL,
  HOME_LEDGER_PROMPT,
  HOME_LEDGER_READOUT_BILLS,
  HOME_LEDGER_READOUT_CASH_SUFFIX,
  HOME_LEDGER_READOUT_CLOCK,
  HOME_LEDGER_SWITCH_BILLS,
  HOME_LEDGER_SWITCH_CASH,
  HOME_LEDGER_SWITCH_CLOCK,
  HOME_LEDGER_TOTAL_SUFFIX,
  householdLedgerCount,
  householdLedgerCta,
  householdLedgerSwitchLabel,
  householdLedgerTotal,
  type HouseholdLedgerSwitches,
} from "@/data/homepage-copy";

const SWITCHES = [
  {
    key: "bills",
    label: HOME_LEDGER_SWITCH_BILLS,
  },
  {
    key: "cash",
    label: HOME_LEDGER_SWITCH_CASH,
  },
  {
    key: "clock",
    label: HOME_LEDGER_SWITCH_CLOCK,
  },
] as const;

type LedgerSwitchKey = (typeof SWITCHES)[number]["key"];

function ledgerReadout(key: LedgerSwitchKey, annualGapLabel: string): string {
  switch (key) {
    case "bills":
      return HOME_LEDGER_READOUT_BILLS;
    case "cash":
      return `${annualGapLabel}${HOME_LEDGER_READOUT_CASH_SUFFIX}`;
    case "clock":
      return HOME_LEDGER_READOUT_CLOCK;
    default: {
      const exhaustive: never = key;
      return exhaustive;
    }
  }
}

export function HomeHouseholdLedger({
  annualGap,
  annualGapLabel,
}: {
  annualGap: number;
  annualGapLabel: string;
}) {
  const [switches, setSwitches] = useState<HouseholdLedgerSwitches>({
    bills: false,
    cash: false,
    clock: false,
  });
  const count = householdLedgerCount(switches);
  const total = householdLedgerTotal(switches, annualGap);
  const cta = householdLedgerCta(switches);
  const fill = `${(count / 3) * 100}%`;
  const brassMix = count / 3;

  return (
    <div className="home-ledger">
      <div className="home-ledger-card">
        <p className="home-ledger-prompt">{HOME_LEDGER_PROMPT}</p>
        <div className="home-ledger-switches">
          {SWITCHES.map((item) => {
            const on = switches[item.key];
            return (
              <button
                key={item.key}
                type="button"
                role="switch"
                aria-checked={on}
                className={`home-ledger-row${on ? " is-on" : ""}`}
                onClick={() => {
                  setSwitches((current) => ({
                    ...current,
                    [item.key]: !current[item.key],
                  }));
                }}
              >
                <span className="home-ledger-toggle" aria-hidden="true">
                  <span className="home-ledger-knob" />
                </span>
                <span className="home-ledger-copy">
                  <span className="home-ledger-label">{item.label}</span>
                  {on ? (
                    <span className="home-ledger-readout">
                      {ledgerReadout(item.key, annualGapLabel)}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>

        <div className="home-ledger-payoff">
          <div className="home-ledger-payoff-head">
            <p className="home-ledger-bar-label">{HOME_LEDGER_BAR_LABEL}</p>
            <p className="home-num home-ledger-count">
              {householdLedgerSwitchLabel(count)}
            </p>
          </div>
          <svg
            className="home-ledger-bar"
            viewBox="0 0 100 8"
            role="meter"
            aria-valuemin={0}
            aria-valuemax={3}
            aria-valuenow={count}
            aria-label={HOME_LEDGER_DRIFT_LABEL}
          >
            <rect width="100" height="8" rx="1" fill="#334155" />
            <rect
              className="home-ledger-bar-fill"
              width={fill}
              height="8"
              rx="1"
              fill={`color-mix(in srgb, #334155 ${Math.round((1 - brassMix) * 100)}%, #D4AF37)`}
            />
          </svg>
          <p className="home-ledger-drift">
            <span>{HOME_LEDGER_DRIFT_LABEL}</span>
            <span className="home-num home-ledger-total">
              <AnimatedNumber value={total} format="usd-exact" />
              {HOME_LEDGER_TOTAL_SUFFIX}
            </span>
          </p>
          {switches.clock ? (
            <p className="home-ledger-runway">{HOME_LEDGER_READOUT_CLOCK}</p>
          ) : null}
          <p className="home-ledger-cta">
            <Link className="home-button home-button-brass" href={cta.href}>
              {cta.label}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
