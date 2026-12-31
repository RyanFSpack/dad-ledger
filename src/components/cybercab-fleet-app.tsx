"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import Link from "next/link";
import { CybercabCar } from "@/components/cybercab-car";
import {
  CYBERCAB_FLEET_PATH,
  EP32_POST_PATH,
  FLEET_AUTHORIZED_VIEW_LABEL,
  FLEET_COPY_LINK,
  FLEET_COPY_PLAN,
  FLEET_COPY_SUMMARY,
  FLEET_CUSTOM_LABEL,
  FLEET_DESTINATION_TOGGLE,
  FLEET_DISCLAIMER,
  FLEET_DOWNLOAD_CSV,
  FLEET_DOWNLOAD_PNG,
  FLEET_FIRST_BUYER_EXTRAS,
  FLEET_ILLUSTRATION_CAPTION,
  FLEET_ILLUSTRATIVE_LABEL,
  FLEET_INCLUDE_PAYCHECK,
  FLEET_LINEAR_NOTE,
  FLEET_NO_VALUE_LEFT,
  FLEET_PAUSE_MOTION,
  FLEET_PRESETS,
  FLEET_QUICK_PICKS,
  FLEET_RANGES,
  FLEET_REMEMBER_LABEL,
  FLEET_REMEMBER_STORAGE_KEY,
  FLEET_RESET_LABEL,
  FLEET_RESUME_MOTION,
  FLEET_SEND_BUDDY,
  FLEET_SET_FLEET,
  FLEET_SOURCES,
  FLEET_TAX_RESERVE_LABEL,
  FLEET_TODAY_FARE_INCOME,
  FLEET_TODAY_TERMS_LABEL,
  type FleetInputs,
} from "@/data/cybercab-fleet";
import {
  applyFirstBuyerExtras,
  applyPreset,
  buildFleetCsv,
  buildFleetPlanSummary,
  decodeFleetSearchParams,
  defaultFleetInputs,
  encodeFleetSearchParams,
  fleetSharePath,
  formatFleetPct,
  formatFleetUsd,
  presetComparison,
  resetToEp32Base,
  roundDisplay,
  sanitizeFleetInputs,
  sensitivityMilesFareGrid,
  sensitivityTornado,
  snapshotFleet,
  toggleDestinationFee,
} from "@/lib/cybercab-fleet";

function downloadText(filename: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function Odometer({
  value,
  reduced,
}: {
  value: number;
  reduced: boolean;
}) {
  const label = formatFleetUsd(value, 0);
  const chars = label.split("");
  return (
    <div className="cf-odometer cf-num" aria-hidden="true">
      {chars.map((char, index) => {
        if (!/\d/.test(char) || reduced) {
          return (
            <span key={`${char}-${index}`} className="cf-digit">
              {char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span key={`${index}-${digit}`} className="cf-digit">
            <span
              className="cf-digit-strip"
              style={{ transform: `translateY(-${digit}em)` }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
}

function drawReceiptPng({
  snapshot,
  landscape,
}: {
  snapshot: ReturnType<typeof snapshotFleet>;
  landscape: boolean;
}) {
  const canvas = document.createElement("canvas");
  const width = landscape ? 1350 : 1080;
  const height = landscape ? 1080 : 1350;
  const dpr = 2;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }
  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#0B132B";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#FAF8F5";
  ctx.fillRect(48, 48, width - 96, height - 96);
  ctx.fillStyle = "#0B132B";
  ctx.font = "700 28px Georgia, serif";
  ctx.fillText("THE DAD LEDGER · CYBERCAB FLEET", 84, 120);
  ctx.font = "22px sans-serif";
  ctx.fillText(
    `${snapshot.inputs.cars} car${snapshot.inputs.cars === 1 ? "" : "s"} · ${
      snapshot.inputs.preset === "custom"
        ? "Custom"
        : FLEET_PRESETS[snapshot.inputs.preset].label
    }`,
    84,
    168,
  );
  ctx.font = "700 54px sans-serif";
  ctx.fillText(formatFleetUsd(snapshot.fleet.headlineNet / 12), 84, 250);
  ctx.font = "22px sans-serif";
  ctx.fillText("illustrative net / month", 84, 286);
  ctx.font = "700 36px sans-serif";
  ctx.fillText(`${formatFleetUsd(snapshot.fleet.headlineNet)} / year`, 84, 350);
  const rows: Array<[string, string]> = [
    ["Full-cost payback", snapshot.payback.fullCostLabel],
    [
      "Cars for paycheck",
      snapshot.paycheck.carsNeeded === null
        ? snapshot.paycheck.message ?? "—"
        : String(snapshot.paycheck.carsNeeded),
    ],
    ["Upfront cash", formatFleetUsd(snapshot.upfrontCash)],
    ["Vehicle cost", formatFleetUsd(snapshot.purchaseCost * snapshot.inputs.cars)],
    ["Assumptions date", "December 26, 2026"],
  ];
  let y = 420;
  ctx.font = "22px sans-serif";
  for (const [label, value] of rows) {
    ctx.fillStyle = "#3e4a45";
    ctx.fillText(label, 84, y);
    ctx.fillStyle = "#14211c";
    ctx.fillText(value, 420, y);
    y += 48;
  }
  ctx.fillStyle = "#3e4a45";
  ctx.font = "18px sans-serif";
  ctx.fillText("dadledger.com/tools/cybercab-fleet", 84, height - 140);
  ctx.fillText(
    "Illustrative scenario. Owner earnings require Tesla's authorization.",
    84,
    height - 104,
  );
  ctx.fillText("Education, not financial advice.", 84, height - 72);

  const link = document.createElement("a");
  link.download = landscape
    ? "dad-ledger-cybercab-fleet-landscape.png"
    : "dad-ledger-cybercab-fleet.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function CybercabFleetApp() {
  const [inputs, setInputs] = useState<FleetInputs>(defaultFleetInputs);
  const [period, setPeriod] = useState<"month" | "year">("month");
  const [scope, setScope] = useState<"car" | "fleet">("fleet");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [roadActive, setRoadActive] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [remember, setRemember] = useState(false);
  const [shareNote, setShareNote] = useState("");
  const [scrubMonth, setScrubMonth] = useState(12);
  const [gridSize, setGridSize] = useState<3 | 5>(5);
  const [celebrated, setCelebrated] = useState(false);
  const liveId = useId();
  const roadRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLElement>(null);
  const prevCars = useRef(inputs.cars);
  const hydrated = useRef(false);
  const celebrateLock = useRef(false);

  const snapshot = useMemo(() => snapshotFleet(inputs), [inputs]);
  const comparison = useMemo(() => presetComparison(inputs), [inputs]);
  const grid = useMemo(
    () => sensitivityMilesFareGrid(inputs, gridSize),
    [inputs, gridSize],
  );
  const tornado = useMemo(() => sensitivityTornado(inputs), [inputs]);

  const headline =
    (scope === "car"
      ? snapshot.fleet.headlineNet / snapshot.inputs.cars
      : snapshot.fleet.headlineNet) / (period === "month" ? 12 : 1);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    const frame = window.requestAnimationFrame(sync);
    media.addEventListener("change", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      media.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const onVis = () => {
      setRoadActive(document.visibilityState !== "hidden");
    };
    const frame = window.requestAnimationFrame(onVis);
    document.addEventListener("visibilitychange", onVis);
    const node = roadRef.current;
    const observer = node
      ? new IntersectionObserver(([entry]) => {
          setRoadActive(Boolean(entry?.isIntersecting) && document.visibilityState !== "hidden");
        })
      : null;
    if (node && observer) {
      observer.observe(node);
    }
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVis);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (hydrated.current) {
      return;
    }
    hydrated.current = true;
    const frame = window.requestAnimationFrame(() => {
      const fromUrl = decodeFleetSearchParams(window.location.search);
      const stored = window.localStorage.getItem(FLEET_REMEMBER_STORAGE_KEY);
      if (window.location.search) {
        setInputs(fromUrl);
      } else if (stored) {
        try {
          setInputs(
            sanitizeFleetInputs(JSON.parse(stored) as Partial<FleetInputs>),
          );
          setRemember(true);
        } catch {
          setInputs(fromUrl);
        }
      }
      if (window.matchMedia("(max-width: 720px)").matches) {
        setGridSize(3);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const query = encodeFleetSearchParams(inputs).toString();
      const next = query
        ? `${CYBERCAB_FLEET_PATH}?${query}`
        : CYBERCAB_FLEET_PATH;
      window.history.replaceState(null, "", next);
      if (remember) {
        window.localStorage.setItem(
          FLEET_REMEMBER_STORAGE_KEY,
          JSON.stringify(inputs),
        );
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [inputs, remember]);

  function update(patch: Partial<FleetInputs>) {
    setInputs((current) => {
      const next = sanitizeFleetInputs({ ...current, ...patch });
      const snap = snapshotFleet(next);
      if (
        snap.paycheck.meterRatio !== null &&
        snap.paycheck.meterRatio >= 1 &&
        !celebrateLock.current &&
        !reduced
      ) {
        celebrateLock.current = true;
        setCelebrated(true);
      }
      return next;
    });
  }

  function setCars(next: number) {
    update({ cars: next });
    if (!reduced && !paused) {
      setDoorsOpen(true);
      window.setTimeout(() => setDoorsOpen(false), 700);
    }
    prevCars.current = next;
  }

  async function sharePlan() {
    const url = `${window.location.origin}${fleetSharePath(inputs)}`;
    const text = buildFleetPlanSummary(snapshot);
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Cybercab Fleet Calculator",
          text,
          url,
        });
        setShareNote("Shared.");
        return;
      }
    } catch {
      // Fall through to copy.
    }
    await navigator.clipboard.writeText(url);
    setShareNote("Link copied.");
  }

  async function copyLink() {
    const url = `${window.location.origin}${fleetSharePath(inputs)}`;
    await navigator.clipboard.writeText(url);
    setShareNote("Link copied.");
  }

  async function copyPlan() {
    await navigator.clipboard.writeText(buildFleetPlanSummary(snapshot));
    setShareNote("Plan copied.");
  }

  const visibleCars = Math.min(inputs.cars, 25);
  const roadMoving = !paused && !reduced && roadActive;
  const scrub = snapshot.schedule[Math.max(0, scrubMonth - 1)];
  const timelineMax = Math.max(
    ...snapshot.schedule.slice(0, 120).map((row) => Math.abs(row.cumulativePosition)),
    1,
  );
  const maxBar = Math.max(
    snapshot.fleet.grossFares,
    Math.abs(snapshot.fleet.headlineNet),
    1,
  );

  const waterfall = [
    { label: "Gross fares", value: snapshot.fleet.grossFares, cost: false },
    { label: "Tesla share", value: -snapshot.fleet.teslaShare, cost: true },
    { label: "Subscription", value: -snapshot.perCar.subscription * inputs.cars, cost: true },
    { label: "Loan", value: -snapshot.fleet.loanPayments, cost: true },
    { label: "Insurance", value: -snapshot.perCar.insurance * inputs.cars, cost: true },
    { label: "Electricity", value: -snapshot.perCar.electricity * inputs.cars, cost: true },
    { label: "Cleaning", value: -snapshot.perCar.cleaning * inputs.cars, cost: true },
    { label: "Registration", value: -snapshot.perCar.registration * inputs.cars, cost: true },
    { label: "Overhead", value: -snapshot.fleet.overhead, cost: true },
    {
      label: snapshot.fleet.headlineNet < 0 ? "Loss" : "Net",
      value: snapshot.fleet.headlineNet,
      cost: snapshot.fleet.headlineNet < 0,
    },
  ];

  return (
    <div className={paused ? "is-paused" : undefined}>
      <div className="cf-wrap cf-band">
        <div className="cf-presets" role="radiogroup" aria-label="Scenario preset">
          {(["conservative", "base", "optimistic"] as const).map((id) => (
            <button
              key={id}
              type="button"
              className="cf-chip"
              aria-pressed={inputs.preset === id}
              onClick={() => setInputs(applyPreset(inputs, id))}
            >
              {FLEET_PRESETS[id].label}
            </button>
          ))}
          {inputs.preset === "custom" ? (
            <span className="cf-chip is-on">{FLEET_CUSTOM_LABEL}</span>
          ) : null}
          <button
            type="button"
            className="cf-chip"
            onClick={() => setInputs(resetToEp32Base())}
          >
            {FLEET_RESET_LABEL}
          </button>
          <button
            type="button"
            className="cf-chip"
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? FLEET_RESUME_MOTION : FLEET_PAUSE_MOTION}
          </button>
        </div>
        <p className="mt-3 text-sm text-[#3e4a45]">{FLEET_AUTHORIZED_VIEW_LABEL}</p>
      </div>

      <section className="cf-band cf-cream" aria-labelledby="fleet-heading">
        <div className="cf-wrap">
          <p className="cf-section-label">01 / YOUR FLEET</p>
          <h2 id="fleet-heading" className="mt-3 text-4xl">
            Your fleet
          </h2>
          <div
            ref={roadRef}
            className={`cf-road mt-6 ${roadMoving ? "is-moving" : ""}`}
          >
            <div className="cf-road-lane" />
            {visibleCars <= 5 ? (
              <div className="cf-fleet-row">
                {Array.from({ length: visibleCars }, (_, index) => (
                  <div
                    key={index}
                    className={`cf-car-slot ${
                      index === visibleCars - 1 && !reduced ? "is-enter" : ""
                    }`}
                  >
                    <CybercabCar doorsOpen={doorsOpen && index === visibleCars - 1} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="cf-fleet-grid">
                {Array.from({ length: visibleCars }, (_, index) => (
                  <div key={index} className="cf-car-slot">
                    <CybercabCar doorsOpen={doorsOpen && index === visibleCars - 1} />
                  </div>
                ))}
              </div>
            )}
          </div>
          <p className="mt-2 text-xs text-[#3e4a45]">{FLEET_ILLUSTRATION_CAPTION}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className="cf-btn" onClick={() => setCars(inputs.cars - 1)}>
              −
            </button>
            <p className="cf-num text-2xl" aria-live="polite">
              {inputs.cars} {inputs.cars === 1 ? "car" : "cars"}
            </p>
            <button type="button" className="cf-btn" onClick={() => setCars(inputs.cars + 1)}>
              +
            </button>
            <div className="cf-picks">
              {FLEET_QUICK_PICKS.map((count) => (
                <button
                  key={count}
                  type="button"
                  className="cf-chip"
                  aria-pressed={inputs.cars === count}
                  onClick={() => setCars(count)}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="cf-band" aria-labelledby="numbers-heading">
        <div className="cf-wrap cf-layout">
          <div>
            <p className="cf-section-label">02 / YOUR NUMBERS</p>
            <h2 id="numbers-heading" className="mt-3 text-4xl">
              Your numbers
            </h2>
            <fieldset className="cf-toggle mt-4">
              <legend className="sr-only">Purchase mode</legend>
              <button
                type="button"
                className="cf-chip"
                aria-pressed={inputs.purchaseMode === "financed"}
                onClick={() => update({ purchaseMode: "financed" })}
              >
                Financed
              </button>
              <button
                type="button"
                className="cf-chip"
                aria-pressed={inputs.purchaseMode === "cash"}
                onClick={() => update({ purchaseMode: "cash" })}
              >
                Cash
              </button>
            </fieldset>

            <SliderField
              id="paid-miles"
              label="Paid miles per day"
              tag="Assumption"
              min={FLEET_RANGES.paidMilesPerDay.min}
              max={FLEET_RANGES.paidMilesPerDay.max}
              step={FLEET_RANGES.paidMilesPerDay.step}
              value={inputs.paidMilesPerDay}
              onChange={(value) =>
                update({ rideMode: "miles", paidMilesPerDay: value })
              }
            />
            <SliderField
              id="fare"
              label="Fare per paid mile"
              tag="Assumption"
              min={FLEET_RANGES.farePerPaidMile.min}
              max={FLEET_RANGES.farePerPaidMile.max}
              step={FLEET_RANGES.farePerPaidMile.step}
              value={inputs.farePerPaidMile}
              onChange={(value) => update({ farePerPaidMile: value })}
            />
            <SliderField
              id="tesla"
              label="Tesla's share"
              tag="Assumption"
              min={0}
              max={100}
              step={1}
              value={roundDisplay(inputs.teslaShare * 100, 0)}
              onChange={(value) => update({ teslaShare: value / 100 })}
            />
            <SliderField
              id="insurance"
              label="Insurance per car per year"
              tag="Assumption"
              min={FLEET_RANGES.insuranceAnnual.min}
              max={FLEET_RANGES.insuranceAnnual.max}
              step={FLEET_RANGES.insuranceAnnual.step}
              value={inputs.insuranceAnnual}
              onChange={(value) => update({ insuranceAnnual: value })}
            />

            <details
              className="cf-card mt-6"
              open={advancedOpen}
              onToggle={(event) =>
                setAdvancedOpen((event.target as HTMLDetailsElement).open)
              }
            >
              <summary className="cursor-pointer text-lg font-semibold">
                Advanced costs and taxes
              </summary>
              <SliderField
                id="price"
                label="Vehicle price per car"
                tag="Source"
                min={FLEET_RANGES.price.min}
                max={FLEET_RANGES.price.max}
                step={FLEET_RANGES.price.step}
                value={inputs.price}
                onChange={(value) => update({ price: value })}
              />
              <label className="mt-4 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={inputs.destinationFeeOn}
                  onChange={(event) =>
                    setInputs(toggleDestinationFee(inputs, event.target.checked))
                  }
                />
                {FLEET_DESTINATION_TOGGLE}
              </label>
              <p className="mt-2">
                <button
                  type="button"
                  className="cf-chip"
                  onClick={() => setInputs(applyFirstBuyerExtras(inputs))}
                >
                  Use first buyer extras {formatFleetUsd(FLEET_FIRST_BUYER_EXTRAS, 2)}
                </button>
              </p>
              <SliderField
                id="extra"
                label="Extra purchase costs per car"
                tag="Assumption"
                min={FLEET_RANGES.extraPurchaseCosts.min}
                max={FLEET_RANGES.extraPurchaseCosts.max}
                step={1}
                value={inputs.extraPurchaseCosts}
                onChange={(value) =>
                  update({ extraPurchaseCosts: value, destinationFeeOn: false })
                }
              />
              {inputs.purchaseMode === "financed" ? (
                <>
                  <SliderField
                    id="down"
                    label="Down payment"
                    tag="Assumption"
                    min={0}
                    max={100}
                    step={1}
                    value={roundDisplay(inputs.downPaymentPct * 100, 0)}
                    onChange={(value) => update({ downPaymentPct: value / 100 })}
                  />
                  <SliderField
                    id="apr"
                    label="Loan APR"
                    tag="Source"
                    min={0}
                    max={20}
                    step={0.01}
                    value={roundDisplay(inputs.apr * 100, 2)}
                    onChange={(value) => update({ apr: value / 100 })}
                  />
                  <label className="cf-field">
                    Loan term
                    <select
                      value={inputs.termMonths}
                      onChange={(event) =>
                        update({
                          termMonths: Number(event.target.value) as FleetInputs["termMonths"],
                        })
                      }
                    >
                      {[12, 24, 36, 48, 60, 72, 84].map((term) => (
                        <option key={term} value={term}>
                          {term} months
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              ) : null}
              <SliderField
                id="empty"
                label="Empty miles as share of total miles"
                tag="Assumption"
                min={0}
                max={80}
                step={1}
                value={roundDisplay(inputs.emptyShare * 100, 0)}
                onChange={(value) => update({ emptyShare: value / 100 })}
              />
              <SliderField
                id="days"
                label="Operating days per year"
                tag="Assumption"
                min={FLEET_RANGES.operatingDays.min}
                max={FLEET_RANGES.operatingDays.max}
                step={1}
                value={inputs.operatingDays}
                onChange={(value) => update({ operatingDays: value })}
              />
              <SliderField
                id="sub"
                label="Autonomy subscription per car per month"
                tag="Source"
                min={FLEET_RANGES.subscriptionMonthly.min}
                max={FLEET_RANGES.subscriptionMonthly.max}
                step={1}
                value={inputs.subscriptionMonthly}
                onChange={(value) => update({ subscriptionMonthly: value })}
              />
              <SliderField
                id="clean"
                label="Cleaning per car per operating day"
                tag="Assumption"
                min={FLEET_RANGES.cleaningPerDay.min}
                max={FLEET_RANGES.cleaningPerDay.max}
                step={1}
                value={inputs.cleaningPerDay}
                onChange={(value) => update({ cleaningPerDay: value })}
              />
              <SliderField
                id="kwh"
                label="Electricity price"
                tag="Source"
                min={FLEET_RANGES.electricityPrice.min}
                max={FLEET_RANGES.electricityPrice.max}
                step={0.001}
                value={inputs.electricityPrice}
                onChange={(value) => update({ electricityPrice: value })}
              />
              <SliderField
                id="mpge"
                label="Efficiency MPGe"
                tag="Source"
                min={FLEET_RANGES.mpge.min}
                max={FLEET_RANGES.mpge.max}
                step={1}
                value={inputs.mpge}
                onChange={(value) => update({ mpge: value })}
              />
              <SliderField
                id="reg"
                label="Registration per car per year"
                tag="Source"
                min={FLEET_RANGES.registrationAnnual.min}
                max={FLEET_RANGES.registrationAnnual.max}
                step={1}
                value={inputs.registrationAnnual}
                onChange={(value) => update({ registrationAnnual: value })}
              />
              <SliderField
                id="other"
                label="Other costs per car per month"
                tag="Assumption"
                min={FLEET_RANGES.otherMonthly.min}
                max={FLEET_RANGES.otherMonthly.max}
                step={1}
                value={inputs.otherMonthly}
                onChange={(value) => update({ otherMonthly: value })}
              />
              <SliderField
                id="overhead"
                label="Fleet overhead per month"
                tag="Assumption"
                min={FLEET_RANGES.overheadMonthly.min}
                max={FLEET_RANGES.overheadMonthly.max}
                step={1}
                value={inputs.overheadMonthly}
                onChange={(value) => update({ overheadMonthly: value })}
              />
              <label className="mt-4 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={inputs.rideMode === "rides"}
                  onChange={(event) => {
                    if (event.target.checked) {
                      update({
                        rideMode: "rides",
                        paidMilesPerDay: inputs.ridesPerDay * inputs.milesPerRide,
                      });
                    } else {
                      update({
                        rideMode: "miles",
                        paidMilesPerDay: inputs.ridesPerDay * inputs.milesPerRide,
                      });
                    }
                  }}
                />
                Enter rides instead of paid miles
              </label>
              {inputs.rideMode === "rides" ? (
                <>
                  <SliderField
                    id="rides"
                    label="Rides per day"
                    tag="Assumption"
                    min={FLEET_RANGES.ridesPerDay.min}
                    max={FLEET_RANGES.ridesPerDay.max}
                    step={1}
                    value={inputs.ridesPerDay}
                    onChange={(value) => update({ ridesPerDay: value })}
                  />
                  <SliderField
                    id="ride-miles"
                    label="Miles per ride"
                    tag="Assumption"
                    min={FLEET_RANGES.milesPerRide.min}
                    max={FLEET_RANGES.milesPerRide.max}
                    step={0.1}
                    value={inputs.milesPerRide}
                    onChange={(value) => update({ milesPerRide: value })}
                  />
                </>
              ) : null}
              <label className="cf-field">
                Estimated value left at end of holding period
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={
                    inputs.remainingValuePct === null
                      ? ""
                      : roundDisplay(inputs.remainingValuePct * 100, 0)
                  }
                  onChange={(event) => {
                    const raw = event.target.value;
                    update({
                      remainingValuePct: raw === "" ? null : Number(raw) / 100,
                    });
                  }}
                />
              </label>
              <SliderField
                id="horizon"
                label="Planning horizon (years)"
                tag="Assumption"
                min={FLEET_RANGES.horizonYears.min}
                max={FLEET_RANGES.horizonYears.max}
                step={1}
                value={inputs.horizonYears}
                onChange={(value) => update({ horizonYears: value })}
              />
              <label className="mt-4 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={inputs.taxEnabled}
                  onChange={(event) => update({ taxEnabled: event.target.checked })}
                />
                Income-tax reserve ({FLEET_TAX_RESERVE_LABEL})
              </label>
              {inputs.taxEnabled ? (
                <SliderField
                  id="tax"
                  label="Simplified tax rate"
                  tag="Assumption"
                  min={0}
                  max={60}
                  step={1}
                  value={roundDisplay(inputs.taxRate * 100, 0)}
                  onChange={(value) => update({ taxRate: value / 100 })}
                />
              ) : null}
              <p className="mt-3 text-sm text-[#3e4a45]">
                Operating days {inputs.operatingDays}. Paid miles{" "}
                {roundDisplay(snapshot.paidMilesYear, 0).toLocaleString("en-US")} ·
                empty miles{" "}
                {roundDisplay(snapshot.emptyMilesYear, 0).toLocaleString("en-US")}.
              </p>
            </details>
          </div>

          <aside
            ref={resultsRef}
            id="fleet-results"
            className="cf-card cf-sticky"
            aria-labelledby="results-heading"
          >
            <p className="cf-section-label">03 / YOUR RESULTS</p>
            <h2 id="results-heading" className="mt-3 text-3xl">
              Your results
            </h2>
            <p className="mt-2 text-sm">{FLEET_ILLUSTRATIVE_LABEL}</p>
            <div className="cf-toggle mt-3">
              <button
                type="button"
                className="cf-chip"
                aria-pressed={scope === "fleet"}
                onClick={() => setScope("fleet")}
              >
                Whole fleet
              </button>
              <button
                type="button"
                className="cf-chip"
                aria-pressed={scope === "car"}
                onClick={() => setScope("car")}
              >
                Per car
              </button>
              <button
                type="button"
                className="cf-chip"
                aria-pressed={period === "month"}
                onClick={() => setPeriod("month")}
              >
                Month
              </button>
              <button
                type="button"
                className="cf-chip"
                aria-pressed={period === "year"}
                onClick={() => setPeriod("year")}
              >
                Year
              </button>
            </div>
            <p className="sr-only" id={liveId} aria-live="polite">
              Illustrative {scope === "car" ? "per car" : "fleet"} net{" "}
              {formatFleetUsd(headline)} per {period}.
            </p>
            <div className="mt-4">
              <Odometer value={headline} reduced={reduced || paused} />
              <p className="cf-num mt-2 text-lg">
                {formatFleetUsd(headline)} / {period}
              </p>
            </div>
            <dl className="mt-4 grid gap-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt>Upfront cash</dt>
                <dd className="cf-num">{formatFleetUsd(snapshot.upfrontCash)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Total vehicle cost</dt>
                <dd className="cf-num">
                  {formatFleetUsd(snapshot.purchaseCost * inputs.cars)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Full-cost payback</dt>
                <dd>{snapshot.payback.fullCostLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Cash-on-cash</dt>
                <dd>{snapshot.returns.cashOnCashLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Cash yield</dt>
                <dd>{formatFleetPct(snapshot.returns.cashYield, 1)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Horizon ROI</dt>
                <dd>
                  {formatFleetPct(snapshot.returns.horizonRoi, 1)}
                  {snapshot.returns.remainingValueAssumedZero
                    ? ` (${FLEET_NO_VALUE_LEFT})`
                    : ""}
                </dd>
              </div>
            </dl>
            {snapshot.payback.beyondHorizon ? (
              <p className="mt-2 text-sm">Payback is beyond the planning horizon.</p>
            ) : null}
            <p className="mt-3 text-sm">
              {FLEET_TODAY_TERMS_LABEL}: {FLEET_TODAY_FARE_INCOME} Illustrative
              ownership-cost net today: {formatFleetUsd(snapshot.todayTermsNet)}.
            </p>
          </aside>
        </div>
      </section>

      <section className="cf-band cf-cream" aria-labelledby="waterfall-heading">
        <div className="cf-wrap">
          <h2 id="waterfall-heading" className="text-3xl">
            Where the money goes
          </h2>
          <p className="mt-2 text-sm">{FLEET_ILLUSTRATIVE_LABEL}</p>
          <div className="cf-waterfall mt-6">
            {waterfall.map((row) => (
              <div key={row.label} className="cf-bar-row">
                <span>{row.label}</span>
                <div className="cf-bar-track">
                  <div
                    className={`cf-bar-fill ${row.cost ? "is-cost" : ""} ${
                      row.value < 0 && row.label === "Loss" ? "is-loss" : ""
                    }`}
                    style={{
                      transform: `scaleX(${Math.min(1, Math.abs(row.value) / maxBar)})`,
                    }}
                  />
                </div>
                <span className="cf-num">{formatFleetUsd(row.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cf-band" aria-labelledby="payback-heading">
        <div className="cf-wrap">
          <h2 id="payback-heading" className="text-3xl">
            Payback timeline
          </h2>
          <label className="cf-field">
            Month {scrubMonth}
            <input
              type="range"
              min={0}
              max={120}
              value={scrubMonth}
              onChange={(event) => setScrubMonth(Number(event.target.value))}
            />
          </label>
          <svg className="cf-timeline mt-4" viewBox="0 0 320 120" role="img">
            <title>Cumulative cash position over 120 months</title>
            <polyline
              fill="none"
              stroke="#D4AF37"
              strokeWidth="2"
              points={snapshot.schedule
                .slice(0, 120)
                .map((row, index) => {
                  const x = (index / 119) * 320;
                  const y = 60 - (row.cumulativePosition / timelineMax) * 50;
                  return `${x},${y}`;
                })
                .join(" ")}
            />
            <line x1="0" x2="320" y1="60" y2="60" stroke="#8A6D1F" strokeDasharray="4 4" />
          </svg>
          <p className="mt-2 text-sm">
            Month {scrubMonth}: cumulative position{" "}
            {formatFleetUsd(scrub?.cumulativePosition ?? -snapshot.upfrontCash)} ·
            remaining loan {formatFleetUsd(scrub?.remainingBalance ?? snapshot.loanAmount)}
          </p>
          <p className="mt-1 text-sm">
            Upfront-cash payback: {snapshot.payback.upfrontCashLabel}
          </p>
        </div>
      </section>

      <section className="cf-band cf-cream" aria-labelledby="paycheck-heading">
        <div className="cf-wrap">
          <p className="cf-section-label">04 / YOUR PAYCHECK</p>
          <h2 id="paycheck-heading" className="mt-3 text-3xl">
            Replace a paycheck
          </h2>
          <div className="cf-field-row mt-4">
            <label className="cf-field">
              Paycheck to replace
              <input
                type="number"
                min={0}
                value={inputs.paycheckAmount ?? ""}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  update({
                    paycheckAmount:
                      event.target.value === "" ? null : Number(event.target.value),
                  })
                }
              />
            </label>
            <select
              aria-label="Paycheck period"
              value={inputs.paycheckPeriod}
              onChange={(event) =>
                update({
                  paycheckPeriod: event.target.value === "month" ? "month" : "year",
                })
              }
            >
              <option value="month">Month</option>
              <option value="year">Year</option>
            </select>
          </div>
          {snapshot.paycheck.carsNeeded !== null ? (
            <p className="mt-3">
              Cars needed: {snapshot.paycheck.carsNeeded}
              {snapshot.paycheck.beyondGarage
                ? ` · ${snapshot.paycheck.message}`
                : ""}
            </p>
          ) : snapshot.paycheck.message ? (
            <p className="mt-3">{snapshot.paycheck.message}</p>
          ) : null}
          {snapshot.paycheck.carsNeeded !== null &&
          snapshot.paycheck.carsNeeded >= 1 &&
          snapshot.paycheck.carsNeeded <= 25 ? (
            <button
              type="button"
              className="cf-btn mt-3"
              onClick={() => setCars(snapshot.paycheck.carsNeeded ?? 1)}
            >
              {FLEET_SET_FLEET}
            </button>
          ) : null}
          <div
            className={`cf-meter mt-4 ${
              celebrated && (snapshot.paycheck.meterRatio ?? 0) >= 1
                ? "is-celebrate"
                : ""
            }`}
          >
            <span
              style={{
                transform: `scaleX(${Math.min(
                  1,
                  Math.max(0, snapshot.paycheck.meterRatio ?? 0),
                )})`,
              }}
            />
          </div>
          <p className="mt-2 text-sm">{snapshot.paycheck.meterLabel}</p>
        </div>
      </section>

      <section className="cf-band" aria-labelledby="whatif-heading">
        <div className="cf-wrap">
          <p className="cf-section-label">05 / WHAT IF</p>
          <h2 id="whatif-heading" className="mt-3 text-3xl">
            Break-even and sensitivity
          </h2>
          {snapshot.breakEven.message ? (
            <p className="mt-3">{snapshot.breakEven.message}</p>
          ) : (
            <ul className="mt-3 space-y-1">
              <li>
                Break-even paid miles/day:{" "}
                {roundDisplay(snapshot.breakEven.paidMilesPerDay ?? 0, 1)}
              </li>
              <li>
                Break-even fare:{" "}
                {formatFleetUsd(snapshot.breakEven.farePerPaidMile ?? 0, 2)}
              </li>
              <li>
                Maximum Tesla share:{" "}
                {formatFleetPct(snapshot.breakEven.maxTeslaShare ?? 0, 0)}
              </li>
            </ul>
          )}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {comparison.map((row) => {
              const max = Math.max(...comparison.map((item) => Math.abs(item.net)), 1);
              return (
                <article key={row.id} className="cf-card">
                  <h3 className="text-xl">{row.label}</h3>
                  <div className="cf-bar-track mt-3">
                    <div
                      className={`cf-bar-fill ${row.net < 0 ? "is-loss" : ""}`}
                      style={{ transform: `scaleX(${Math.abs(row.net) / max})` }}
                    />
                  </div>
                  <p className="cf-num mt-2">{formatFleetUsd(row.net)} / year</p>
                </article>
              );
            })}
          </div>
          <div className="mt-6">
            <button
              type="button"
              className="cf-chip"
              onClick={() => setGridSize((size) => (size === 5 ? 3 : 5))}
            >
              {gridSize === 5 ? "Show 3 × 3 grid" : "Show 5 × 5 grid"}
            </button>
            <div className="cf-table-wrap mt-3">
              <table>
                <caption className="sr-only">Paid miles and fare sensitivity</caption>
                <thead>
                  <tr>
                    <th>Miles \ Fare</th>
                    {Array.from({ length: gridSize }, (_, index) => (
                      <th key={index}>
                        {formatFleetUsd(grid[index]?.fare ?? 0, 2)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: gridSize }, (_, row) => (
                    <tr key={row}>
                      <th>{roundDisplay(grid[row * gridSize]?.miles ?? 0, 0)}</th>
                      {Array.from({ length: gridSize }, (_, col) => (
                        <td key={col} className="cf-num">
                          {formatFleetUsd(grid[row * gridSize + col]?.net ?? 0)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <ol className="mt-6 space-y-2">
            {tornado.map((row) => (
              <li key={row.id}>
                {row.label}: {formatFleetUsd(row.low)} to {formatFleetUsd(row.high)}
              </li>
            ))}
          </ol>
          {snapshot.depreciation.enabled ? (
            <p className="mt-4 text-sm">
              Economic profit after depreciation:{" "}
              {formatFleetUsd(snapshot.depreciation.economicProfit)}. Headline cash
              flow does not subtract depreciation, because the loan payment already
              repays principal.
            </p>
          ) : null}
          <p className="mt-4 text-sm">{FLEET_LINEAR_NOTE}</p>
        </div>
      </section>

      <section className="cf-band cf-navy" aria-labelledby="receipt-heading">
        <div className="cf-wrap">
          <p className="cf-section-label">06 / YOUR RECEIPT</p>
          <h2 id="receipt-heading" className="mt-3 text-3xl">
            Send to a buddy
          </h2>
          <p className="mt-2 text-sm text-[#b8c0d4]">
            Shared links keep every calculator input. The paycheck stays out unless
            you check Include my paycheck goal.
          </p>
          <label className="mt-3 flex items-center gap-2">
            <input
              type="checkbox"
              checked={inputs.includePaycheckInLink}
              onChange={(event) =>
                update({ includePaycheckInLink: event.target.checked })
              }
            />
            {FLEET_INCLUDE_PAYCHECK}
          </label>
          <label className="mt-2 flex items-center gap-2">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => {
                const on = event.target.checked;
                setRemember(on);
                if (!on) {
                  window.localStorage.removeItem(FLEET_REMEMBER_STORAGE_KEY);
                }
              }}
            />
            {FLEET_REMEMBER_LABEL}
          </label>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="cf-btn" onClick={() => void sharePlan()}>
              {FLEET_SEND_BUDDY}
            </button>
            <button type="button" className="cf-btn cf-btn-ghost" onClick={() => void copyLink()}>
              {FLEET_COPY_LINK}
            </button>
            <button type="button" className="cf-btn cf-btn-ghost" onClick={() => void copyPlan()}>
              {FLEET_COPY_PLAN}
            </button>
            <button
              type="button"
              className="cf-btn cf-btn-ghost"
              onClick={() => void navigator.clipboard.writeText(buildFleetPlanSummary(snapshot)).then(() => setShareNote("Summary copied."))}
            >
              {FLEET_COPY_SUMMARY}
            </button>
            <button
              type="button"
              className="cf-btn cf-btn-ghost"
              onClick={() => drawReceiptPng({ snapshot, landscape: false })}
            >
              {FLEET_DOWNLOAD_PNG}
            </button>
            <button
              type="button"
              className="cf-btn cf-btn-ghost"
              onClick={() => drawReceiptPng({ snapshot, landscape: true })}
            >
              Landscape PNG
            </button>
            <button
              type="button"
              className="cf-btn cf-btn-ghost"
              onClick={() =>
                downloadText(
                  "dad-ledger-cybercab-fleet.csv",
                  buildFleetCsv(snapshot),
                  "text/csv",
                )
              }
            >
              {FLEET_DOWNLOAD_CSV}
            </button>
          </div>
          <p className="mt-3 text-sm" aria-live="polite">
            {shareNote}
          </p>
          <p className="mt-6 text-sm">
            <Link className="text-link" href={EP32_POST_PATH}>
              Ep32 companion post
            </Link>
            {" · "}
            <Link className="text-link" href="/tools/compounding-clock">
              Compounding Clock
            </Link>
            {" · "}
            <Link className="text-link" href="/rate-audit">
              Rate &amp; Bill Check
            </Link>
          </p>
        </div>
      </section>

      <section className="cf-band cf-cream">
        <div className="cf-wrap">
          <h2 className="text-3xl">Sources</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {FLEET_SOURCES.map((source) => (
              <li key={source.id}>
                <span className="cf-tag">{source.tag}</span>{" "}
                {source.href ? (
                  <a className="text-link" href={source.href}>
                    {source.label}
                  </a>
                ) : (
                  source.label
                )}
                {source.dated ? ` · ${source.dated}` : ""}. {source.detail}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm">{FLEET_DISCLAIMER}</p>
        </div>
      </section>

      <div className="cf-sticky-bar">
        <p className="cf-num">
          {inputs.cars} {inputs.cars === 1 ? "car" : "cars"} ·{" "}
          {formatFleetUsd(snapshot.fleet.headlineNet / 12)}/mo
        </p>
        <a className="cf-btn" href="#fleet-results">
          Results
        </a>
      </div>
    </div>
  );
}

function SliderField({
  id,
  label,
  tag,
  min,
  max,
  step,
  value,
  onChange,
}: {
  id: string;
  label: string;
  tag: "Source" | "Assumption";
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="cf-field">
      <label htmlFor={id}>
        {label}
        <span className="cf-tag">{tag}</span>
      </label>
      <div className="cf-field-row">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <input
          aria-label={`${label} value`}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </div>
    </div>
  );
}
