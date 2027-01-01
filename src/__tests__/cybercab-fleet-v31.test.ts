import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CybercabPhoto } from "@/components/cybercab-photo";
import {
  FLEET_DEFAULTS,
  FLEET_DISCLAIMER,
  FLEET_FIRST_BUYER_EXTRAS,
  FLEET_PAGE_DISCLAIMER,
} from "@/data/cybercab-fleet";
import {
  applyPaycheckQuickGoal,
  applyPreset,
  buildFleetCsv,
  decodeFleetSearchParams,
  defaultFleetInputs,
  dropFareBy25Percent,
  encodeFleetSearchParams,
  fleetPaybackDisplayLabel,
  fleetPaybackStripLabel,
  annualFleetNet,
  roundDisplay,
  snapshotFleet,
} from "@/lib/cybercab-fleet";
import {
  paybackMarkerPoint,
  tornadoBarSides,
  waterfallBarLayout,
} from "@/lib/cybercab-fleet-charts";
import {
  applyManualFleetPatch,
  canEnableFleetStress,
  disableFleetStress,
  emptyFleetStressState,
  enableFleetStress,
} from "@/lib/cybercab-fleet-stress";

function readSrc(relativePath: string): string {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

function applyAllStress(inputs = defaultFleetInputs()) {
  let next = inputs;
  let state = emptyFleetStressState();
  for (const id of ["tesla", "insurance", "offline", "fares"] as const) {
    const enabled = enableFleetStress(next, state, id);
    next = enabled.inputs;
    state = enabled.state;
  }
  return { inputs: next, state };
}

describe("cybercab fleet v3.1 locked defaults", () => {
  it("keeps Ep32 defaults and reference annual nets", () => {
    expect(FLEET_DEFAULTS.price).toBe(29_990);
    expect(FLEET_DEFAULTS.apr).toBe(0.0714);
    expect(FLEET_DEFAULTS.termMonths).toBe(60);
    const base = snapshotFleet();
    expect(roundDisplay(base.fleet.netCashFlow, 0)).toBe(24_156);
    expect(roundDisplay(base.fleet.netCashFlow / 12, 0)).toBe(2_013);
    expect(roundDisplay(base.payback.fullCostMonths ?? 0, 1)).toBe(12.3);
    expect(
      roundDisplay(
        snapshotFleet({ purchaseMode: "cash" }).payback.fullCostMonths ?? 0,
        1,
      ),
    ).toBe(11.5);
    expect(roundDisplay(base.breakEven.paidMilesPerDay ?? 0, 1)).toBe(45.7);
    expect(
      roundDisplay(
        snapshotFleet(applyPreset(defaultFleetInputs(), "conservative")).fleet
          .netCashFlow,
        0,
      ),
    ).toBe(-12_333);
    expect(
      roundDisplay(
        snapshotFleet(applyPreset(defaultFleetInputs(), "optimistic")).fleet
          .netCashFlow,
        0,
      ),
    ).toBe(79_610);
    const stressed = applyAllStress();
    const snap = snapshotFleet(stressed.inputs);
    expect(roundDisplay(snap.fleet.netCashFlow, 0)).toBe(-3_984);
    expect(roundDisplay(snap.fleet.netCashFlow / 12, 0)).toBe(-332);
    expect(roundDisplay(snap.payback.fullCostMonths ?? 0, 1)).toBe(135.5);
    expect(
      roundDisplay(snapshotFleet({ cars: 10 }).fleet.netCashFlow / 12, 0),
    ).toBe(20_130);
  });
});

describe("cybercab fleet v3.1 stress state", () => {
  it("round-trips each chip and all four together", () => {
    const original = defaultFleetInputs({ farePerPaidMile: 2.15 });
    for (const id of ["tesla", "insurance", "offline", "fares"] as const) {
      const on = enableFleetStress(original, emptyFleetStressState(), id);
      const off = disableFleetStress(on.inputs, on.state, id);
      expect(off.inputs).toEqual(original);
    }
    const stacked = applyAllStress(original);
    let restored = stacked.inputs;
    let state = stacked.state;
    for (const id of ["fares", "offline", "insurance", "tesla"] as const) {
      const off = disableFleetStress(restored, state, id);
      restored = off.inputs;
      state = off.state;
    }
    expect(restored.farePerPaidMile).toBe(2.15);
    expect(restored.teslaShare).toBe(original.teslaShare);
    expect(restored.insuranceAnnual).toBe(original.insuranceAnnual);
    expect(restored.operatingDays).toBe(original.operatingDays);

    const fareOn = enableFleetStress(
      defaultFleetInputs(),
      emptyFleetStressState(),
      "fares",
    );
    expect(fareOn.inputs.farePerPaidMile).toBe(1.65);
    expect(encodeFleetSearchParams(fareOn.inputs).get("fare")).toBe("1.65");
    expect(dropFareBy25Percent(FLEET_DEFAULTS.farePerPaidMile)).toBe(1.65);
  });

  it("clears only the edited stress chip and never overwrites a changed value", () => {
    const insured = enableFleetStress(
      defaultFleetInputs(),
      emptyFleetStressState(),
      "insurance",
    );
    expect(insured.inputs.insuranceAnnual).toBe(12_000);
    const edited = applyManualFleetPatch(insured.inputs, insured.state, {
      insuranceAnnual: 9_000,
    });
    expect(edited.state.insurance).toBeUndefined();
    expect(edited.inputs.insuranceAnnual).toBe(9_000);

    const stacked = applyAllStress();
    const unrelated = applyManualFleetPatch(stacked.inputs, stacked.state, {
      paidMilesPerDay: 90,
    });
    expect(unrelated.state.tesla).toBeTruthy();
    expect(unrelated.state.insurance).toBeTruthy();
    expect(unrelated.state.offline).toBeTruthy();
    expect(unrelated.state.fares).toBeTruthy();

    const changed = applyManualFleetPatch(insured.inputs, insured.state, {
      insuranceAnnual: 9_000,
    });
    const toggled = disableFleetStress(
      changed.inputs,
      { insurance: insured.state.insurance },
      "insurance",
    );
    expect(toggled.inputs.insuranceAnnual).toBe(9_000);
  });

  it("clamps stress values and disables no-op chips", () => {
    const highInsurance = enableFleetStress(
      defaultFleetInputs({ insuranceAnnual: 12_000 }),
      emptyFleetStressState(),
      "insurance",
    );
    expect(highInsurance.inputs.insuranceAnnual).toBe(20_000);

    const fewDays = enableFleetStress(
      defaultFleetInputs({ operatingDays: 10 }),
      emptyFleetStressState(),
      "offline",
    );
    expect(fewDays.inputs.operatingDays).toBe(0);

    expect(
      canEnableFleetStress(defaultFleetInputs({ teslaShare: 0.5 }), "tesla"),
    ).toBe(false);
    expect(
      canEnableFleetStress(defaultFleetInputs({ teslaShare: 0.6 }), "tesla"),
    ).toBe(false);
    expect(
      canEnableFleetStress(
        applyPreset(defaultFleetInputs(), "conservative"),
        "tesla",
      ),
    ).toBe(false);

    const active = enableFleetStress(
      defaultFleetInputs(),
      emptyFleetStressState(),
      "tesla",
    );
    const off = disableFleetStress(active.inputs, active.state, "tesla");
    expect(off.inputs.teslaShare).toBe(FLEET_DEFAULTS.teslaShare);
    expect(off.state.tesla).toBeUndefined();
  });
});

describe("cybercab fleet v3.1 charts and labels", () => {
  it("places the Base payback marker on zero and hides invalid markers", () => {
    const base = snapshotFleet();
    const values = base.schedule
      .filter((row) => row.month <= 60)
      .map((row) => row.cumulativePosition);
    const marker = paybackMarkerPoint({
      fullCostMonths: base.payback.fullCostMonths,
      horizonMonths: 60,
      minVal: Math.min(0, ...values),
      maxVal: Math.max(0, ...values),
    });
    expect(marker).not.toBeNull();
    expect(marker?.y).toBeCloseTo(
      paybackMarkerPoint({
        fullCostMonths: 0,
        horizonMonths: 60,
        minVal: Math.min(0, ...values),
        maxVal: Math.max(0, ...values),
      })?.y ?? Number.NaN,
      6,
    );
    expect(
      paybackMarkerPoint({
        fullCostMonths: null,
        horizonMonths: 60,
        minVal: -1,
        maxVal: 1,
      }),
    ).toBeNull();
    expect(
      paybackMarkerPoint({
        fullCostMonths: 80,
        horizonMonths: 60,
        minVal: -1,
        maxVal: 1,
      }),
    ).toBeNull();
  });

  it("draws tornado bars by financial impact and keeps waterfall bars inside the track", () => {
    expect(tornadoBarSides(-1200, 1200)).toEqual({
      downside: -1200,
      upside: 1200,
    });
    expect(tornadoBarSides(5313, -5313)).toEqual({
      downside: -5313,
      upside: 5313,
    });
    expect(tornadoBarSides(-10, -2)).toEqual({ downside: -10, upside: 0 });
    expect(tornadoBarSides(4, 9)).toEqual({ downside: 0, upside: 9 });
    expect(tornadoBarSides(0, 0)).toEqual({ downside: 0, upside: 0 });

    const tiny = waterfallBarLayout(0.995, 0.01);
    expect(tiny.leftPct).toBeGreaterThanOrEqual(0);
    expect(tiny.leftPct + tiny.widthPct).toBeLessThanOrEqual(100);
    const overflow = waterfallBarLayout(0.2, 0.9);
    expect(overflow.leftPct + overflow.widthPct).toBeLessThanOrEqual(100);
  });

  it("labels payback cases without changing numeric payback fields", () => {
    const base = snapshotFleet();
    expect(base.payback.fullCostLabel).toBe("12.3 months");
    expect(fleetPaybackDisplayLabel(base)).toBe("12.3 months");
    expect(fleetPaybackStripLabel(base)).toBe("Base · 12.3 mo payback");

    const conservative = snapshotFleet(
      applyPreset(defaultFleetInputs(), "conservative"),
    );
    expect(conservative.payback.fullCostMonths).toBeNull();
    expect(fleetPaybackDisplayLabel(conservative)).toBe("Does not pay back");
    expect(fleetPaybackStripLabel(conservative)).toBe(
      "Conservative · Does not pay back",
    );

    const slow = snapshotFleet({ farePerPaidMile: 0.82 });
    expect(slow.payback.fullCostMonths).toBeNull();
    expect(slow.schedule[slow.schedule.length - 1]?.netCashFlow ?? 0).toBeGreaterThan(
      0,
    );
    expect(fleetPaybackDisplayLabel(slow)).toBe("20+ years");
    expect(fleetPaybackStripLabel(slow)).toBe("Custom · Payback 20+ years");

    const allStress = snapshotFleet(applyAllStress().inputs);
    expect(allStress.payback.beyondHorizon).toBe(true);
    expect(fleetPaybackStripLabel(allStress)).toBe("Custom · 135.5 mo payback");
  });
});

describe("cybercab fleet v3.1 paycheck, math, CSV, and copy", () => {
  it("sets annual quick goals without putting them in the link", () => {
    const next = applyPaycheckQuickGoal(
      defaultFleetInputs({ paycheckPeriod: "month", paycheckAmount: 4_000 }),
      90_000,
    );
    expect(next.paycheckAmount).toBe(90_000);
    expect(next.paycheckPeriod).toBe("year");
    expect(next.includePaycheckInLink).toBe(false);
    expect(snapshotFleet(next).paycheck.carsNeeded).toBe(4);
    expect(snapshotFleet().inputs.paycheckAmount).toBeNull();
  });

  it("keeps annualFleetNet aligned with snapshot headline net", () => {
    const cases = [
      defaultFleetInputs(),
      applyPreset(defaultFleetInputs(), "conservative"),
      applyPreset(defaultFleetInputs(), "optimistic"),
      defaultFleetInputs({ purchaseMode: "cash" }),
      defaultFleetInputs({ downPaymentPct: 0.2 }),
      defaultFleetInputs({
        rideMode: "rides",
        ridesPerDay: 18,
        milesPerRide: 6,
      }),
      defaultFleetInputs({ cars: 5, overheadMonthly: 80 }),
      defaultFleetInputs({ includeDestinationFee: true }),
      defaultFleetInputs({ taxEnabled: true, taxRate: 0.2 }),
      defaultFleetInputs({ taxEnabled: false, taxRate: 0.2 }),
    ];
    for (const inputs of cases) {
      expect(annualFleetNet(inputs)).toBe(snapshotFleet(inputs).fleet.headlineNet);
    }
  });

  it("exports month 0, new CSV fields, and tax headline totals", () => {
    const plain = snapshotFleet();
    const csv = buildFleetCsv(plain);
    const monthRows = csv
      .trim()
      .split("\n")
      .filter((line) => /^\d+,/.test(line));
    expect(monthRows).toHaveLength(61);
    expect(monthRows[0]?.startsWith("0,")).toBe(true);
    expect(plain.schedule[0]?.cumulativePosition).toBeCloseTo(-29_990, 6);
    expect(csv).toContain("input,rideMode,miles");
    expect(csv).toContain("input,remainingValuePct,");
    expect(csv).toContain("result,headlineNetAnnual,");
    expect(csv).toContain("result,todayTermsNet,");
    expect(csv).toContain("result,beyondHorizon,");
    expect(csv).not.toContain("paycheck");
    expect(csv).toContain(`result,fleetNetAnnual,${plain.fleet.netCashFlow}`);

    const taxed = snapshotFleet({ taxEnabled: true, taxRate: 0.2 });
    const taxedCsv = buildFleetCsv(taxed);
    expect(taxedCsv).toContain(`result,fleetNetAnnual,${taxed.fleet.netCashFlow}`);
    expect(taxedCsv).toContain(
      `result,headlineNetAnnual,${taxed.fleet.headlineNet}`,
    );
    expect(taxed.fleet.headlineNet).not.toBe(taxed.fleet.netCashFlow);
    expect(taxedCsv).toContain("input,taxEnabled,true");
    expect(taxedCsv).toContain("input,taxRate,0.2");
  });

  it("shows today's terms net and keeps combined purchase costs", () => {
    expect(roundDisplay(snapshotFleet().todayTermsNet, 0)).toBe(-17_540);
    const both = snapshotFleet({
      includeDestinationFee: true,
      extraPurchaseCosts: FLEET_FIRST_BUYER_EXTRAS,
    });
    expect(both.purchaseCost).toBe(29_990 + FLEET_FIRST_BUYER_EXTRAS + 1_390);
  });

  it("checks hero, headings, units, receipt date, badge, and deferred open image", () => {
    const page = readSrc("src/app/tools/cybercab-fleet/page.tsx");
    const app = readSrc("src/components/cybercab-fleet-app.tsx");
    const photo = readSrc("src/components/cybercab-photo.tsx");
    expect(page).toContain("FLEET_PAGE_DISCLAIMER");
    expect(page).not.toContain("{FLEET_DISCLAIMER}</p>\n          <p");
    expect(page).toContain("{FLEET_DISCLAIMER}");
    expect(FLEET_DISCLAIMER).toBe("Education, not financial advice.");
    expect(FLEET_PAGE_DISCLAIMER.length).toBeGreaterThan(20);
    expect(app).toContain(
      '<h2 className="sr-only">Fleet controls and live results</h2>',
    );
    expect(app).toContain(
      '<h2 className="sr-only">Financial breakdown and scenarios</h2>',
    );
    expect(app).toContain('ariaUnit="dollars"');
    expect(app).toContain("Value left at horizon in percent");
    expect(app).toContain("FLEET_TERMS_AS_OF");
    expect(app).not.toContain('Assumptions date", "December 26, 2026"');
    expect(app).toContain("+{extraCars} more");
    expect(app).not.toContain("aria-label={`${extraCars} more cars`}");
    expect(photo).toContain("preload={hero}");
    const markup = renderToStaticMarkup(
      createElement(CybercabPhoto, {
        hero: true,
        sizes: "92vw",
      }),
    );
    expect(markup).toContain("cybercab-closed.webp");
    expect(markup).not.toContain("cybercab-open.webp");
  });

  it("decodes existing v1 links, fare-only links, UTM params, and paycheck links", () => {
    const fareOnly = decodeFleetSearchParams("v=1&fare=1.65");
    expect(fareOnly.farePerPaidMile).toBe(1.65);

    const withUtm = decodeFleetSearchParams(
      "v=1&preset=base&utm_source=youtube&utm_medium=description",
    );
    expect(withUtm.preset).toBe("base");
    expect(withUtm.cars).toBe(1);

    const paycheck = decodeFleetSearchParams(
      "v=1&keep=1&pay=5000&payunit=month",
    );
    expect(paycheck.includePaycheckInLink).toBe(true);
    expect(paycheck.paycheckAmount).toBe(5_000);
    expect(paycheck.paycheckPeriod).toBe("month");
  });
});
