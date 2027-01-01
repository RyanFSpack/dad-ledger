import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  cybercabFleetFaqs,
  CYBERCAB_FLEET_PATH,
  FLEET_DEFAULTS,
  FLEET_DESTINATION_FEE,
  FLEET_DISCLAIMER,
  FLEET_H1,
  FLEET_META_DESCRIPTION,
  FLEET_PAGE_DISCLAIMER,
  FLEET_SUBTITLE,
  FLEET_TITLE,
} from "@/data/cybercab-fleet";
import {
  applyPreset,
  buildFleetCsv,
  decodeFleetSearchParams,
  defaultFleetInputs,
  dropFareBy25Percent,
  encodeFleetSearchParams,
  annualFleetNet,
  fleetWaterfall,
  formatFleetUsd,
  hasFleetParams,
  mergeFleetSearchParams,
  monthlyLoanPayment,
  resetToEp32Base,
  roundDisplay,
  sensitivityMilesFareGrid,
  sensitivityTornado,
  snapshotFleet,
  toggleDestinationFee,
} from "@/lib/cybercab-fleet";
import { faqPageSchema } from "@/lib/schema";
import sitemap from "@/app/sitemap";

function readSrc(relativePath: string): string {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

describe("cybercab fleet math", () => {
  it("matches the Ep32 financed Base case for one car", () => {
    const snap = snapshotFleet();
    expect(snap.monthlyLoanPayment).toBeCloseTo(595.82, 2);
    expect(snap.fiveYearInterest).toBeCloseTo(5759.25, 2);
    expect(snap.paidMilesYear).toBe(34_500);
    expect(snap.totalMilesYear).toBe(46_000);
    expect(snap.perCar.grossFares).toBe(75_900);
    expect(snap.perCar.teslaShare).toBe(26_565);
    expect(snap.perCar.ownerRevenue).toBe(49_335);
    expect(snap.perCar.subscription).toBe(3_588);
    expect(snap.perCar.loanPayments).toBeCloseTo(7_149.85, 1);
    expect(snap.perCar.insurance).toBe(6_000);
    expect(roundDisplay(snap.perCar.electricity, 0)).toBe(4_880);
    expect(snap.perCar.cleaning).toBe(2_760);
    expect(snap.perCar.registration).toBe(802);
    expect(roundDisplay(snap.perCar.netCashFlow, 0)).toBe(24_156);
    expect(roundDisplay(snap.perCar.netCashFlow / 12, 0)).toBe(2_013);
    expect(roundDisplay(snap.electricityPerMile, 3)).toBe(0.106);
  });

  it("matches the nine Ep32 scenario and fleet combinations", () => {
    const cases = [
      { preset: "conservative" as const, cars: 1, net: -12_333 },
      { preset: "conservative" as const, cars: 5, net: -61_663 },
      { preset: "conservative" as const, cars: 10, net: -123_326 },
      { preset: "base" as const, cars: 1, net: 24_156 },
      { preset: "base" as const, cars: 5, net: 120_778 },
      { preset: "base" as const, cars: 10, net: 241_555 },
      { preset: "optimistic" as const, cars: 1, net: 79_610 },
      { preset: "optimistic" as const, cars: 5, net: 398_050 },
      { preset: "optimistic" as const, cars: 10, net: 796_100 },
    ];
    for (const row of cases) {
      const snap = snapshotFleet(
        applyPreset(defaultFleetInputs({ cars: row.cars }), row.preset),
      );
      expect(roundDisplay(snap.fleet.netCashFlow, 0)).toBe(row.net);
    }
  });

  it("matches cash, 20% down, payback, yield, and break-even from the plan", () => {
    const financed = snapshotFleet();
    const cash = snapshotFleet({ purchaseMode: "cash" });
    const down = snapshotFleet({ downPaymentPct: 0.2 });

    expect(roundDisplay(cash.fleet.netCashFlow, 0)).toBe(31_305);
    expect(cash.upfrontCash).toBe(29_990);
    expect(roundDisplay(financed.payback.fullCostMonths ?? 0, 1)).toBe(12.3);
    expect(roundDisplay(cash.payback.fullCostMonths ?? 0, 1)).toBe(11.5);
    expect(roundDisplay(financed.returns.cashYield, 3)).toBe(0.805);
    expect(roundDisplay(cash.returns.cashYield, 3)).toBe(1.044);
    expect(financed.returns.cashOnCash).toBeNull();
    expect(financed.upfrontCash).toBe(0);
    expect(down.upfrontCash).toBe(5_998);
    expect(down.monthlyLoanPayment).toBeCloseTo(476.66, 2);
    expect(roundDisplay(down.fleet.netCashFlow, 0)).toBe(25_586);
    expect(roundDisplay((down.returns.cashOnCash ?? 0) * 100, 1)).toBe(426.6);

    expect(roundDisplay(financed.breakEven.paidMilesPerDay ?? 0, 1)).toBe(45.7);
    expect(roundDisplay(financed.breakEven.farePerPaidMile ?? 0, 2)).toBe(1.12);
    expect(roundDisplay(financed.breakEven.maxTeslaShare ?? 0, 2)).toBe(0.67);

    const conservative = snapshotFleet(applyPreset(defaultFleetInputs(), "conservative"));
    const optimistic = snapshotFleet(applyPreset(defaultFleetInputs(), "optimistic"));
    expect(roundDisplay(conservative.breakEven.paidMilesPerDay ?? 0, 1)).toBe(108.7);
    expect(roundDisplay(optimistic.breakEven.paidMilesPerDay ?? 0, 1)).toBe(26.0);

    const paycheck = snapshotFleet({ paycheckAmount: 60_000, paycheckPeriod: "year" });
    expect(paycheck.paycheck.carsNeeded).toBe(3);
    const conservativePay = snapshotFleet({
      ...applyPreset(defaultFleetInputs(), "conservative"),
      paycheckAmount: 60_000,
      paycheckPeriod: "year",
    });
    expect(conservativePay.paycheck.message).toContain("won't replace");
  });

  it("handles zero APR, cash, down payment, destination fee, and overhead", () => {
    expect(monthlyLoanPayment(29_990, 0, 60)).toBeCloseTo(29_990 / 60, 8);
    const zeroApr = snapshotFleet({ apr: 0 });
    expect(zeroApr.monthlyLoanPayment).toBeCloseTo(29_990 / 60, 8);
    expect(zeroApr.fiveYearInterest).toBe(0);

    const fullDown = snapshotFleet({ downPaymentPct: 1 });
    expect(fullDown.loanAmount).toBe(0);
    expect(fullDown.monthlyLoanPayment).toBe(0);
    expect(roundDisplay(fullDown.fleet.netCashFlow, 0)).toBe(31_305);

    const dest = snapshotFleet(toggleDestinationFee(defaultFleetInputs(), true));
    expect(dest.inputs.includeDestinationFee).toBe(true);
    expect(dest.extraPurchaseCosts).toBe(0);
    expect(dest.destinationFee).toBe(FLEET_DESTINATION_FEE);
    expect(dest.purchaseCost).toBe(29_990 + 1_390);
    expect(dest.monthlyLoanPayment).toBeGreaterThan(595.82);

    const destPlusExtras = snapshotFleet({
      includeDestinationFee: true,
      extraPurchaseCosts: 500,
    });
    expect(destPlusExtras.extraPurchaseCosts).toBe(500);
    expect(destPlusExtras.purchaseCost).toBe(29_990 + 500 + 1_390);

    const overhead = snapshotFleet({ cars: 5, overheadMonthly: 100 });
    const baseFive = snapshotFleet({ cars: 5 });
    expect(overhead.fleet.netCashFlow).toBeCloseTo(
      baseFive.fleet.netCashFlow - 1_200,
      6,
    );
  });

  it("clamps edge cases and keeps a 25-car garage", () => {
    const zeroMiles = snapshotFleet({ paidMilesPerDay: 0 });
    expect(zeroMiles.perCar.grossFares).toBe(0);
    expect(zeroMiles.fleet.netCashFlow).toBeLessThan(0);

    const negative = snapshotFleet({
      cars: -4,
      paidMilesPerDay: -10,
      farePerPaidMile: -1,
    });
    expect(negative.inputs.cars).toBe(1);
    expect(negative.inputs.paidMilesPerDay).toBe(0);
    expect(negative.inputs.farePerPaidMile).toBe(0);

    const maxed = snapshotFleet({ cars: 99 });
    expect(maxed.inputs.cars).toBe(25);
    expect(maxed.schedule.length).toBeGreaterThanOrEqual(60);

    const zeroDays = snapshotFleet({ operatingDays: 0 });
    expect(zeroDays.paidMilesYear).toBe(0);
    expect(zeroDays.perCar.cleaning).toBe(0);
    expect(zeroDays.breakEven.message).toBeTruthy();
  });

  it("rounds the 25% fare stress drop to cents", () => {
    expect(FLEET_DEFAULTS.farePerPaidMile * 0.75).toBe(1.6500000000000001);
    expect(dropFareBy25Percent(FLEET_DEFAULTS.farePerPaidMile)).toBe(1.65);
    expect(dropFareBy25Percent(1.6)).toBe(1.2);
    expect(dropFareBy25Percent(2.8)).toBe(2.1);
    expect(String(dropFareBy25Percent(2.2))).toBe("1.65");

    const stressed = defaultFleetInputs({
      farePerPaidMile: dropFareBy25Percent(FLEET_DEFAULTS.farePerPaidMile),
    });
    expect(stressed.farePerPaidMile).toBe(1.65);
    expect(encodeFleetSearchParams(stressed).get("fare")).toBe("1.65");

    const app = readSrc("src/components/cybercab-fleet-app.tsx");
    expect(app).toContain("dropFareBy25Percent(inputs.farePerPaidMile)");
    expect(app).toContain("roundDisplay(inputs.farePerPaidMile, 2)");
  });

  it("round-trips URL state and ignores unknown versions", () => {
    const original = defaultFleetInputs({
      cars: 5,
      purchaseMode: "cash",
      paidMilesPerDay: 120,
      farePerPaidMile: 2.4,
      includeDestinationFee: true,
      extraPurchaseCosts: 250,
      paycheckAmount: 5_000,
      paycheckPeriod: "month",
      includePaycheckInLink: true,
      remainingValuePct: 0.2,
      taxEnabled: true,
      taxRate: 0.22,
    });
    const encoded = encodeFleetSearchParams(original);
    const decoded = decodeFleetSearchParams(encoded);
    expect(decoded.cars).toBe(5);
    expect(decoded.purchaseMode).toBe("cash");
    expect(decoded.paidMilesPerDay).toBe(120);
    expect(decoded.farePerPaidMile).toBe(2.4);
    expect(decoded.includeDestinationFee).toBe(true);
    expect(decoded.extraPurchaseCosts).toBe(250);
    expect(decoded.paycheckAmount).toBe(5_000);
    expect(decoded.paycheckPeriod).toBe("month");
    expect(decoded.remainingValuePct).toBe(0.2);
    expect(decoded.taxEnabled).toBe(true);
    expect(decoded.taxRate).toBe(0.22);

    const hiddenPay = encodeFleetSearchParams(
      defaultFleetInputs({ paycheckAmount: 5_000, includePaycheckInLink: false }),
    );
    expect(hiddenPay.get("pay")).toBeNull();

    const future = decodeFleetSearchParams("v=9&cars=10");
    expect(future).toEqual(resetToEp32Base());

    const junk = decodeFleetSearchParams("v=1&cars=nope&fare=abc&buy=lease");
    expect(junk.cars).toBe(FLEET_DEFAULTS.cars);
    expect(junk.farePerPaidMile).toBe(FLEET_DEFAULTS.farePerPaidMile);
    expect(junk.purchaseMode).toBe("financed");
  });

  it("builds a monthly CSV with inputs and horizon rows", () => {
    const snap = snapshotFleet({ cars: 2 });
    const csv = buildFleetCsv(snap);
    expect(csv).toContain("input,cars,2");
    expect(csv).toContain("result,fleetNetAnnual,");
    const monthRows = csv
      .trim()
      .split("\n")
      .filter((line) => /^\d+,/.test(line));
    expect(monthRows).toHaveLength(61);
    expect(csv).not.toContain("dadkitcheck.com");
  });

  it("keeps sensitivity axes aligned and uses annual net", () => {
    const grid = sensitivityMilesFareGrid(defaultFleetInputs(), 5);
    expect(grid.milesAxis).toHaveLength(5);
    expect(grid.fareAxis).toHaveLength(5);
    expect(new Set(grid.fareAxis).size).toBe(5);
    expect(new Set(grid.milesAxis).size).toBe(5);
    expect(grid.cells).toHaveLength(5);
    expect(grid.cells[2]?.[2]).toBeCloseTo(annualFleetNet(), 6);
    expect(grid.milesAxis[2]).toBe(100);
    expect(grid.fareAxis[2]).toBe(2.2);
  });

  it("puts tax into the monthly schedule, payback, and horizon ROI", () => {
    const taxed = snapshotFleet({ taxEnabled: true, taxRate: 0.2 });
    const plain = snapshotFleet();
    expect(taxed.fleet.headlineNet).toBeCloseTo(plain.fleet.netCashFlow * 0.8, 4);
    expect(taxed.schedule[0]?.month).toBe(0);
    const yearTax = taxed.schedule
      .slice(1, 13)
      .reduce((sum, row) => sum + (plain.schedule[row.month]?.netCashFlow ?? 0) - row.netCashFlow, 0);
    expect(yearTax).toBeGreaterThan(0);
    expect(taxed.payback.fullCostMonths ?? 0).toBeGreaterThan(
      plain.payback.fullCostMonths ?? 0,
    );
    expect(taxed.returns.horizonRoi).toBeLessThan(plain.returns.horizonRoi);
  });

  it("exposes month 0 on the payback schedule", () => {
    const snap = snapshotFleet();
    expect(snap.schedule[0]?.month).toBe(0);
    expect(snap.schedule[0]?.cumulativePosition).toBeCloseTo(-29_990, 6);
    expect(snap.schedule[12]?.month).toBe(12);
  });

  it("balances the waterfall from gross fares to headline net", () => {
    const snap = snapshotFleet({
      otherMonthly: 40,
      overheadMonthly: 25,
      taxEnabled: true,
      taxRate: 0.1,
    });
    const steps = fleetWaterfall(snap);
    const gross = steps[0]?.amount ?? 0;
    const deductions = steps
      .slice(1, -1)
      .reduce((sum, step) => sum + step.amount, 0);
    expect(steps.some((step) => step.id === "other")).toBe(true);
    expect(steps.some((step) => step.id === "overhead")).toBe(true);
    expect(steps.some((step) => step.id === "tax")).toBe(true);
    expect(gross + deductions).toBeCloseTo(snap.fleet.headlineNet, 6);
  });

  it("caps ride-mode paid miles at 300", () => {
    const snap = snapshotFleet({
      rideMode: "rides",
      ridesPerDay: 100,
      milesPerRide: 20,
    });
    expect(snap.paidMilesPerDay).toBe(300);
  });

  it("returns null break-even values instead of NaN or Infinity", () => {
    const snap = snapshotFleet({
      paidMilesPerDay: 0,
      operatingDays: 0,
      farePerPaidMile: 0,
    });
    expect(snap.breakEven.paidMilesPerDay).toBeNull();
    expect(snap.breakEven.farePerPaidMile).toBeNull();
    expect(snap.breakEven.maxTeslaShare).toBeNull();
    expect(Number.isFinite(snap.returns.cashYield)).toBe(true);
    expect(Number.isFinite(snap.returns.horizonRoi)).toBe(true);
  });

  it("formats signed dollars for losses", () => {
    expect(formatFleetUsd(-12333, 0)).toContain("12,333");
    expect(formatFleetUsd(-12333, 0).startsWith("−")).toBe(true);
  });
});

describe("cybercab fleet page wiring", () => {
  it("keeps FAQ schema identical to the visible FAQ copy", () => {
    expect(cybercabFleetFaqs).toHaveLength(6);
    const schema = faqPageSchema(cybercabFleetFaqs);
    expect(schema.mainEntity).toEqual(
      cybercabFleetFaqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    );
    const page = readSrc("src/app/tools/cybercab-fleet/page.tsx");
    for (const faq of cybercabFleetFaqs) {
      expect(page).toContain("cybercabFleetFaqs");
      expect(faq.question.length).toBeGreaterThan(0);
      expect(faq.answer.length).toBeGreaterThan(0);
    }
    expect(page).toContain("FLEET_H1");
    expect(FLEET_H1).toBe("What if you owned a fleet of Tesla Cybercabs?");
    expect(page).toContain("FLEET_SUBTITLE");
    expect(FLEET_SUBTITLE).toBe(
      "Pick 1 to 25 cars, tweak the numbers, and see what it really takes to replace a paycheck.",
    );
    expect(page).toContain("FLEET_PAGE_DISCLAIMER");
    expect(FLEET_PAGE_DISCLAIMER).toBe(
      "Illustrative model only: assumes Tesla allows private owner fleets and depends on your inputs. Educational tool from The Dad Ledger, not financial, tax or investment advice, and not affiliated with Tesla.",
    );
    expect(page).toContain("noscript");
    expect(page).toContain("WebApplication");
    expect(page).toContain("faqPageSchema(cybercabFleetFaqs)");
    expect(page).toContain("FLEET_DISCLAIMER");
    expect(FLEET_DISCLAIMER).toBe("Education, not financial advice.");
    expect(page).not.toContain("dadkitcheck.com");
    expect(page).not.toContain("LLC");
  });

  it("lists the tool in the sitemap and llms files", async () => {
    const entries = await sitemap();
    expect(
      entries.some(
        (entry) => entry.url === `https://www.dadledger.com${CYBERCAB_FLEET_PATH}`,
      ),
    ).toBe(true);
    const llms = readSrc("public/llms.txt");
    const full = readSrc("public/llms-full.txt");
    expect(llms).toContain("https://www.dadledger.com/tools/cybercab-fleet");
    expect(full).toContain("https://www.dadledger.com/tools/cybercab-fleet");
    expect(llms.toLowerCase()).not.toContain("dadkitcheck.com");
    expect(full.toLowerCase()).not.toContain("dadkitcheck.com");
  });

  it("uses the plan title and meta description", () => {
    expect(FLEET_TITLE).toBe(
      "Cybercab Fleet Calculator: Costs, Earnings & Payback | The Dad Ledger",
    );
    expect(FLEET_META_DESCRIPTION).toBe(
      "Free Cybercab fleet calculator. See how 1 to 25 cars could earn, what they cost, and how many it could take to replace a paycheck.",
    );
  });

  it("swaps the garage art to the rendered Cybercab photos", () => {
    const closed = path.join(
      process.cwd(),
      "public/tools/cybercab-fleet/cybercab-closed.webp",
    );
    const open = path.join(
      process.cwd(),
      "public/tools/cybercab-fleet/cybercab-open.webp",
    );
    expect(readFileSync(closed).byteLength).toBeGreaterThan(1000);
    expect(readFileSync(open).byteLength).toBeGreaterThan(1000);
    const app = readSrc("src/components/cybercab-fleet-app.tsx");
    const photo = readSrc("src/components/cybercab-photo.tsx");
    const css = readSrc("src/app/tools/cybercab-fleet/cybercab-fleet.css");
    const config = readSrc("next.config.ts");
    expect(app).toContain("CybercabPhoto");
    expect(app).not.toContain("CybercabCar");
    expect(app).not.toContain("cybercab-car");
    expect(photo).toContain("/tools/cybercab-fleet/cybercab-closed.webp");
    expect(photo).toContain("/tools/cybercab-fleet/cybercab-open.webp");
    expect(photo).toContain("next/image");
    expect(photo).not.toContain("unoptimized");
    expect(css).toContain("#0a1a35");
    expect(css).toContain("cf-car-photo-open");
    expect(css).not.toContain(".cf-door");
    expect(config).toContain("minimumCacheTTL: 2678400");
    expect(config).toContain('formats: ["image/webp"]');
  });
});

describe("cybercab fleet v3 state and bugs", () => {
  it("treats only calculator keys as a shared fleet URL", () => {
    expect(hasFleetParams("")).toBe(false);
    expect(hasFleetParams("?utm_source=youtube&utm_medium=description")).toBe(
      false,
    );
    expect(hasFleetParams("?ref=ep32&fbclid=abc&gclid=xyz")).toBe(false);
    expect(hasFleetParams("?v=1&preset=base")).toBe(true);
    expect(hasFleetParams("utm_source=youtube&cars=5")).toBe(true);
  });

  it("preserves attribution params when merging calculator state", () => {
    const merged = mergeFleetSearchParams(
      "?utm_source=youtube&utm_medium=description&ref=ep32&fbclid=abc&gclid=xyz&cars=9",
      defaultFleetInputs({ cars: 3, paidMilesPerDay: 80 }),
    );
    const params = new URLSearchParams(merged.slice(1));
    expect(params.get("utm_source")).toBe("youtube");
    expect(params.get("utm_medium")).toBe("description");
    expect(params.get("ref")).toBe("ep32");
    expect(params.get("fbclid")).toBe("abc");
    expect(params.get("gclid")).toBe("xyz");
    expect(params.get("cars")).toBe("3");
    expect(params.get("miles")).toBe("80");
    expect(params.get("v")).toBe("1");
  });

  it("perturbs rides-mode paid miles from rides times miles, not the unused miles field", () => {
    const rides = defaultFleetInputs({
      rideMode: "rides",
      ridesPerDay: 10,
      milesPerRide: 5,
      paidMilesPerDay: 100,
    });
    const fromRides = sensitivityTornado(rides).find(
      (row) => row.id === "paidMilesPerDay",
    );
    const fromMiles = sensitivityTornado(
      defaultFleetInputs({
        rideMode: "miles",
        paidMilesPerDay: 50,
      }),
    ).find((row) => row.id === "paidMilesPerDay");
    expect(fromRides).toEqual(fromMiles);
    expect(fromRides?.low).not.toBe(
      sensitivityTornado(
        defaultFleetInputs({ rideMode: "miles", paidMilesPerDay: 100 }),
      ).find((row) => row.id === "paidMilesPerDay")?.low,
    );
  });

  it("keeps Ep32 Base defaults after the v3 wiring", () => {
    const snap = snapshotFleet();
    expect(snap.inputs.price).toBe(29_990);
    expect(snap.inputs.downPaymentPct).toBe(0);
    expect(snap.inputs.purchaseMode).toBe("financed");
    expect(roundDisplay(snap.fleet.netCashFlow / 12, 0)).toBe(2_013);
    expect(roundDisplay(snap.payback.fullCostMonths ?? 0, 1)).toBe(12.3);
    expect(roundDisplay(snap.breakEven.paidMilesPerDay ?? 0, 1)).toBe(45.7);
    const cash = snapshotFleet({ purchaseMode: "cash" });
    expect(roundDisplay(cash.payback.fullCostMonths ?? 0, 1)).toBe(11.5);
  });

  it("guards storage, share cancel, active styles, and conversion hooks in source", () => {
    const app = readSrc("src/components/cybercab-fleet-app.tsx");
    const css = readSrc("src/app/tools/cybercab-fleet/cybercab-fleet.css");
    const page = readSrc("src/app/tools/cybercab-fleet/page.tsx");
    const watch = readSrc("src/components/cybercab-fleet-watch-card.tsx");
    const copy = readSrc("src/data/cybercab-fleet.ts");
    expect(app).toContain("safeStorageGet");
    expect(app).toContain("safeStorageSet");
    expect(app).toContain("safeStorageRemove");
    expect(app).toContain("AbortError");
    expect(app).toContain("hasFleetParams");
    expect(app).toContain("mergeFleetSearchParams");
    expect(app).toContain("window.location.hash");
    expect(app).toContain('key={`fare-${col}`}');
    expect(app).toContain('key={`mile-${row}`}');
    expect(app).toContain('role="region"');
    expect(app).toContain("aria-controls");
    expect(app).toContain('role="tabpanel"');
    expect(css).toContain('.cf-chip[aria-checked="true"]');
    expect(css).toContain('.cf-tab[aria-selected="true"]');
    expect(css).toContain(".cf-hero .cf-quiet");
    expect(page).toContain("SignupForm");
    expect(page).toContain("CybercabFleetWatchCard");
    expect(page).toContain("FLEET_DISCLAIMER");
    expect(page).toContain("FLEET_PAGE_DISCLAIMER");
    expect(watch).toContain("FLEET_WATCH_CARD_TITLE");
    expect(copy).toContain("Watch Ryan test these numbers");
    expect(copy).toContain("utm_campaign=cybercab-fleet");
    expect(copy).toContain("maxresdefault.jpg");
    expect(page).not.toContain("email alert");
    expect(app).not.toContain("dadkitcheck.com");
  });

  it("keeps the mobile result strip on solid garage navy", () => {
    const css = readSrc("src/app/tools/cybercab-fleet/cybercab-fleet.css");
    expect(css).toContain(".cybercab-fleet .cf-result-strip");
    expect(css).toContain("background: #0a1a35");
    expect(css).toContain("bottom: 4.7rem");
  });
});
