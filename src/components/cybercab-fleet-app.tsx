"use client";

import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { CybercabPhoto } from "@/components/cybercab-photo";
import {
  CYBERCAB_FLEET_PATH,
  EP32_POST_PATH,
  FLEET_COPY_SUMMARY,
  FLEET_CUSTOM_LABEL,
  FLEET_DESTINATION_TOGGLE,
  FLEET_DOWNLOAD_CSV,
  FLEET_DOWNLOAD_PNG,
  FLEET_FIRST_BUYER_EXTRAS,
  FLEET_INCLUDE_PAYCHECK,
  FLEET_NO_VALUE_LEFT,
  FLEET_ODOMETER_LABEL,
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
  FLEET_STRESS_FARES,
  FLEET_STRESS_INSURANCE,
  FLEET_STRESS_LABEL,
  FLEET_STRESS_OFFLINE,
  FLEET_STRESS_TESLA,
  type FleetInputs,
} from "@/data/cybercab-fleet";
import {
  applyFirstBuyerExtras,
  applyPreset,
  buildFleetCsv,
  buildFleetPlanSummary,
  decodeFleetSearchParams,
  defaultFleetInputs,
  dropFareBy25Percent,
  fleetSharePath,
  fleetWaterfall,
  formatFleetPct,
  formatFleetUsd,
  hasFleetParams,
  mergeFleetSearchParams,
  presetComparison,
  resetToEp32Base,
  rideMilesPerDayUncapped,
  roundDisplay,
  sanitizeFleetInputs,
  sensitivityMilesFareGrid,
  sensitivityTornado,
  snapshotFleet,
  toggleDestinationFee,
  type FleetMonthRow,
  type FleetWaterfallStep,
} from "@/lib/cybercab-fleet";

type InsightTab = "money" | "payback" | "paycheck" | "sensitivity";
type StressId = "tesla" | "insurance" | "offline" | "fares";

const INSIGHT_TABS: Array<[InsightTab, string]> = [
  ["money", "Where the money goes"],
  ["payback", "Payback timeline"],
  ["paycheck", "Replace your paycheck"],
  ["sensitivity", "Sensitivity"],
];

const PRESET_IDS = ["conservative", "base", "optimistic"] as const;

function safeStorageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode and blocked storage should not crash the calculator.
  }
}

function safeStorageRemove(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Private mode and blocked storage should not crash the calculator.
  }
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

function moveRovingIndex(
  event: KeyboardEvent<HTMLButtonElement>,
  length: number,
  index: number,
): number | null {
  switch (event.key) {
    case "ArrowRight":
    case "ArrowDown":
      event.preventDefault();
      return (index + 1) % length;
    case "ArrowLeft":
    case "ArrowUp":
      event.preventDefault();
      return (index - 1 + length) % length;
    case "Home":
      event.preventDefault();
      return 0;
    case "End":
      event.preventDefault();
      return length - 1;
    default:
      return null;
  }
}

function downloadText(filename: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function Odometer({ value, reduced }: { value: number; reduced: boolean }) {
  const label = formatFleetUsd(value, 0);
  const chars = label.split("");
  const digitCount = chars.filter((char) => /\d/.test(char)).length;
  const slots = chars.map((char, index) => {
    const digitsBefore = chars
      .slice(0, index)
      .filter((item) => /\d/.test(item)).length;
    return {
      char,
      slotFromRight: digitCount - digitsBefore,
    };
  });
  return (
    <div className="cf-odometer cf-num" aria-hidden="true">
      {slots.map(({ char, slotFromRight }) => {
        if (!/\d/.test(char) || reduced) {
          return (
            <span key={`sym-${slotFromRight}-${char}`} className="cf-digit">
              {char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span key={`digit-${slotFromRight}`} className="cf-digit">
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

function PaybackCurve({
  schedule,
  horizonMonths,
  scrubMonth,
  fullCostMonths,
}: {
  schedule: FleetMonthRow[];
  horizonMonths: number;
  scrubMonth: number;
  fullCostMonths: number | null;
}) {
  const points = schedule.filter((row) => row.month <= horizonMonths);
  if (points.length < 2) {
    return null;
  }
  const width = 640;
  const height = 220;
  const padX = 16;
  const padY = 16;
  const values = points.map((row) => row.cumulativePosition);
  const minVal = Math.min(0, ...values);
  const maxVal = Math.max(0, ...values);
  const span = Math.max(maxVal - minVal, 1);
  const xFor = (month: number) =>
    padX + (month / Math.max(horizonMonths, 1)) * (width - padX * 2);
  const yFor = (value: number) =>
    padY + ((maxVal - value) / span) * (height - padY * 2);
  const zeroY = yFor(0);
  const line = points
    .map(
      (row, index) =>
        `${index === 0 ? "M" : "L"} ${xFor(row.month).toFixed(1)} ${yFor(row.cumulativePosition).toFixed(1)}`,
    )
    .join(" ");
  const area = `${line} L ${xFor(points[points.length - 1]?.month ?? 0).toFixed(1)} ${zeroY.toFixed(1)} L ${xFor(points[0]?.month ?? 0).toFixed(1)} ${zeroY.toFixed(1)} Z`;
  const breakEven =
    fullCostMonths === null
      ? null
      : points.reduce((best, row) =>
          Math.abs(row.month - fullCostMonths) < Math.abs(best.month - fullCostMonths)
            ? row
            : best,
        );
  const scrub = points.find((row) => row.month === scrubMonth) ?? points[0];

  return (
    <svg
      className="cf-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Cumulative cash position over the planning horizon"
    >
      <line
        x1={padX}
        x2={width - padX}
        y1={zeroY}
        y2={zeroY}
        stroke="#c4bba8"
        strokeDasharray="4 4"
      />
      <path d={area} fill="rgba(11, 19, 43, 0.12)" />
      <path d={line} fill="none" stroke="#0b132b" strokeWidth="2.5" />
      {breakEven ? (
        <circle
          cx={xFor(breakEven.month)}
          cy={yFor(breakEven.cumulativePosition)}
          r="5"
          fill="#d4af37"
          stroke="#0b132b"
          strokeWidth="1.5"
        />
      ) : null}
      {scrub ? (
        <line
          x1={xFor(scrub.month)}
          x2={xFor(scrub.month)}
          y1={padY}
          y2={height - padY}
          stroke="#8a6d1f"
          strokeWidth="1.5"
        />
      ) : null}
    </svg>
  );
}

function WaterfallChart({ steps }: { steps: FleetWaterfallStep[] }) {
  const values = steps.flatMap((step) => [step.start, step.end, 0]);
  const minVal = Math.min(0, ...values);
  const maxVal = Math.max(0, ...values);
  const span = Math.max(maxVal - minVal, 1);
  return (
    <div className="cf-waterfall mt-4">
      {steps.map((step) => {
        const left = (Math.min(step.start, step.end) - minVal) / span;
        const width = Math.abs(step.end - step.start) / span;
        return (
          <div key={step.id} className="cf-bar-row">
            <span>{step.label}</span>
            <div className="cf-fall">
              <span
                className={step.amount < 0 ? "is-cost" : ""}
                style={{
                  left: `${Math.max(0, left) * 100}%`,
                  width: `${Math.max(2, width * 100)}%`,
                }}
              />
            </div>
            <span className="cf-num">{formatFleetUsd(step.amount)}</span>
          </div>
        );
      })}
    </div>
  );
}

function TornadoChart({
  rows,
}: {
  rows: Array<{ id: string; label: string; low: number; high: number }>;
}) {
  const maxAbs = Math.max(
    1,
    ...rows.flatMap((row) => [Math.abs(row.low), Math.abs(row.high)]),
  );
  return (
    <div className="cf-tornado">
      {rows.map((row) => {
        const lowWidth = (Math.abs(row.low) / maxAbs) * 50;
        const highWidth = (Math.abs(row.high) / maxAbs) * 50;
        return (
          <div key={row.id} className="cf-tornado-row">
            <span>{row.label}</span>
            <div className="cf-tornado-track" aria-hidden="true">
              <span
                className="is-low"
                style={{
                  right: "50%",
                  width: `${lowWidth}%`,
                }}
              />
              <span
                className="is-high"
                style={{
                  left: "50%",
                  width: `${highWidth}%`,
                }}
              />
            </div>
            <span className="cf-num">
              {formatFleetUsd(row.low)} to {formatFleetUsd(row.high)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function carSizeToken(count: number): "1" | "2" | "few" | "grid" {
  if (count <= 1) return "1";
  if (count === 2) return "2";
  if (count <= 5) return "few";
  return "grid";
}

function carPhotoSizes(token: "1" | "2" | "few" | "grid"): string {
  switch (token) {
    case "1":
      return "(min-width: 960px) 560px, 92vw";
    case "2":
      return "(min-width: 960px) 224px, 46vw";
    case "few":
      return "(min-width: 960px) 168px, 30vw";
    case "grid":
      return "(min-width: 960px) 112px, 18vw";
    default: {
      const exhaustive: never = token;
      return exhaustive;
    }
  }
}

export function CybercabFleetApp({
  afterSources,
}: {
  afterSources?: ReactNode;
}) {
  const [inputs, setInputs] = useState<FleetInputs>(defaultFleetInputs);
  const deferredInputs = useDeferredValue(inputs);
  const [period, setPeriod] = useState<"month" | "year">("month");
  const [scope, setScope] = useState<"car" | "fleet">("fleet");
  const [tab, setTab] = useState<InsightTab>("money");
  const [paused, setPaused] = useState(false);
  const [roadActive, setRoadActive] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [doorOpen, setDoorOpen] = useState<Record<number, boolean>>({});
  const [remember, setRemember] = useState(false);
  const [toast, setToast] = useState("");
  const [exportOpen, setExportOpen] = useState(false);
  const [scrubMonth, setScrubMonth] = useState(12);
  const [gridSize, setGridSize] = useState<3 | 5>(5);
  const [liveText, setLiveText] = useState("");
  const liveId = useId();
  const tabBaseId = useId();
  const roadRef = useRef<HTMLDivElement>(null);
  const resultStripRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const presetRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timers = useRef<number[]>([]);
  const hydrated = useRef(false);
  const stressBackup = useRef<Partial<Record<StressId, number>>>({});
  const [stressOn, setStressOn] = useState<Record<StressId, boolean>>({
    tesla: false,
    insurance: false,
    offline: false,
    fares: false,
  });
  const [stripInView, setStripInView] = useState(true);

  const snapshot = useMemo(() => snapshotFleet(inputs), [inputs]);
  const insightInputs = tab === "money" ? inputs : deferredInputs;
  const comparison = useMemo(
    () => (tab === "sensitivity" ? presetComparison(insightInputs) : []),
    [insightInputs, tab],
  );
  const grid = useMemo(
    () =>
      tab === "sensitivity"
        ? sensitivityMilesFareGrid(insightInputs, gridSize)
        : null,
    [gridSize, insightInputs, tab],
  );
  const tornado = useMemo(
    () => (tab === "sensitivity" ? sensitivityTornado(insightInputs) : []),
    [insightInputs, tab],
  );
  const waterfall = useMemo(() => fleetWaterfall(snapshot), [snapshot]);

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
          setRoadActive(
            Boolean(entry?.isIntersecting) &&
              document.visibilityState !== "hidden",
          );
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
      const stored = safeStorageGet(FLEET_REMEMBER_STORAGE_KEY);
      if (hasFleetParams(window.location.search)) {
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
      const next = `${CYBERCAB_FLEET_PATH}${mergeFleetSearchParams(
        window.location.search,
        inputs,
      )}${window.location.hash}`;
      window.history.replaceState(null, "", next);
      if (remember) {
        safeStorageSet(FLEET_REMEMBER_STORAGE_KEY, JSON.stringify(inputs));
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [inputs, remember]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLiveText(
        `Illustrative ${scope === "car" ? "per car" : "fleet"} net ${formatFleetUsd(headline)} per ${period}.`,
      );
    }, 400);
    return () => window.clearTimeout(timer);
  }, [headline, period, scope]);

  useEffect(() => {
    return () => {
      for (const id of timers.current) {
        window.clearTimeout(id);
      }
    };
  }, []);

  function clearDoorTimers() {
    for (const id of timers.current) {
      window.clearTimeout(id);
    }
    timers.current = [];
  }

  function update(patch: Partial<FleetInputs>) {
    setInputs((current) => sanitizeFleetInputs({ ...current, ...patch }));
  }

  useEffect(() => {
    const node = resultStripRef.current;
    if (!node) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setStripInView(Boolean(entry?.isIntersecting));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!exportOpen) {
      return;
    }
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setExportOpen(false);
      }
    };
    const onPointer = (event: PointerEvent) => {
      const node = exportRef.current;
      if (node && event.target instanceof Node && !node.contains(event.target)) {
        setExportOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [exportOpen]);

  function sequenceDoors(index: number) {
    if (reduced || paused || !roadActive) {
      return;
    }
    clearDoorTimers();
    setDoorOpen((current) => ({ ...current, [index]: false }));
    timers.current.push(
      window.setTimeout(() => {
        setDoorOpen((current) => ({ ...current, [index]: true }));
      }, 360),
    );
    timers.current.push(
      window.setTimeout(() => {
        setDoorOpen((current) => ({ ...current, [index]: false }));
      }, 360 + 900),
    );
  }

  function setCars(next: number) {
    const clamped = Math.min(25, Math.max(1, next));
    const previous = inputs.cars;
    update({ cars: clamped });
    if (clamped > previous) {
      sequenceDoors(Math.min(clamped - 1, 4));
    }
  }

  function toggleStress(id: StressId) {
    const turningOn = !stressOn[id];
    setStressOn((current) => ({ ...current, [id]: turningOn }));
    switch (id) {
      case "tesla":
        if (turningOn) {
          stressBackup.current.tesla = inputs.teslaShare;
          update({ teslaShare: 0.5 });
        } else {
          update({ teslaShare: stressBackup.current.tesla ?? inputs.teslaShare });
        }
        return;
      case "insurance":
        if (turningOn) {
          stressBackup.current.insurance = inputs.insuranceAnnual;
          update({ insuranceAnnual: inputs.insuranceAnnual * 2 });
        } else {
          update({
            insuranceAnnual:
              stressBackup.current.insurance ?? inputs.insuranceAnnual,
          });
        }
        return;
      case "offline":
        if (turningOn) {
          stressBackup.current.offline = inputs.operatingDays;
          update({ operatingDays: Math.max(0, inputs.operatingDays - 21) });
        } else {
          update({
            operatingDays: stressBackup.current.offline ?? inputs.operatingDays,
          });
        }
        return;
      case "fares":
        if (turningOn) {
          stressBackup.current.fares = inputs.farePerPaidMile;
          update({
            farePerPaidMile: dropFareBy25Percent(inputs.farePerPaidMile),
          });
        } else {
          update({
            farePerPaidMile:
              stressBackup.current.fares ?? inputs.farePerPaidMile,
          });
        }
        return;
      default: {
        const exhaustive: never = id;
        return exhaustive;
      }
    }
  }

  async function sharePlan() {
    const url = `${window.location.origin}${fleetSharePath(inputs)}`;
    const text = buildFleetPlanSummary(snapshot);
    const mobile = window.matchMedia("(max-width: 720px)").matches;
    try {
      if (mobile && navigator.share) {
        await navigator.share({
          title: "Cybercab Fleet Calculator",
          text,
          url,
        });
        setToast("Shared.");
        return;
      }
    } catch (error) {
      if (isAbortError(error)) {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setToast("Link copied.");
    } catch {
      setToast("Copy failed. Copy the URL from the address bar.");
    }
  }

  const visibleCars = inputs.cars;
  const sizeToken = carSizeToken(visibleCars);
  const compact = visibleCars > 5;
  const shownCars = compact ? 5 : visibleCars;
  const extraCars = compact ? visibleCars - 5 : 0;
  const photoSizes = carPhotoSizes(sizeToken);
  const roadMoving = !paused && !reduced && roadActive;
  const scrub = snapshot.schedule[scrubMonth] ?? snapshot.schedule[0];
  const rideUncapped = rideMilesPerDayUncapped(inputs);
  const rideCapped =
    inputs.rideMode === "rides" && rideUncapped > FLEET_RANGES.paidMilesPerDay.max;
  const paycheckCoverage =
    snapshot.paycheck.meterRatio === null
      ? "—"
      : snapshot.paycheck.meterLabel || "—";

  return (
    <div className={paused ? "is-paused" : undefined}>
      <section className="cf-band cf-cream" aria-label="Fleet cockpit">
        <div className="cf-wrap cf-layout">
          <div>
            <div
              ref={roadRef}
              className={`cf-road cf-garage ${roadMoving ? "is-moving" : ""}`}
              role="region"
              aria-label={`Cybercab fleet garage showing ${shownCars} of ${inputs.cars} cars`}
            >
              <div className="cf-road-lane" />
              <div
                className={visibleCars > 5 ? "cf-fleet-grid" : "cf-fleet-row"}
                data-count={shownCars}
              >
                {Array.from({ length: shownCars }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`cf-car-slot ${
                      index === shownCars - 1 && !reduced ? "is-enter" : ""
                    }`}
                    data-size={sizeToken}
                    aria-pressed={Boolean(doorOpen[index])}
                    aria-label={`Toggle butterfly doors on Cybercab ${index + 1}`}
                    onClick={() =>
                      setDoorOpen((current) => ({
                        ...current,
                        [index]: !current[index],
                      }))
                    }
                  >
                    <CybercabPhoto
                      hero={visibleCars === 1 && index === 0}
                      lazy={visibleCars > 1}
                      sizes={photoSizes}
                      doorsOpen={Boolean(doorOpen[index])}
                    />
                  </button>
                ))}
                {extraCars > 0 ? (
                  <p className="cf-fleet-more" aria-label={`${extraCars} more cars`}>
                    +{extraCars}
                  </p>
                ) : null}
              </div>
              <div className="cf-result-strip" ref={resultStripRef}>
                <strong className="cf-num">
                  {formatFleetUsd(snapshot.fleet.headlineNet / 12)} / mo
                </strong>
                <span>
                  {inputs.preset === "custom"
                    ? FLEET_CUSTOM_LABEL
                    : FLEET_PRESETS[inputs.preset].label}{" "}
                  · {snapshot.payback.fullCostLabel}
                </span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="cf-btn"
                aria-label="Remove a car"
                disabled={inputs.cars <= 1}
                onClick={() => setCars(inputs.cars - 1)}
              >
                −
              </button>
              <p className="cf-num text-xl">
                {inputs.cars} {inputs.cars === 1 ? "car" : "cars"}
              </p>
              <button
                type="button"
                className="cf-btn"
                aria-label="Add a car"
                disabled={inputs.cars >= 25}
                onClick={() => setCars(inputs.cars + 1)}
              >
                +
              </button>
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
              <button
                type="button"
                className="cf-chip"
                onClick={() => setPaused((value) => !value)}
              >
                {paused ? FLEET_RESUME_MOTION : FLEET_PAUSE_MOTION}
              </button>
            </div>

            <div
              className="cf-presets mt-4"
              role="radiogroup"
              aria-label="Scenario preset"
            >
              {PRESET_IDS.map((id, index) => (
                <button
                  key={id}
                  ref={(node) => {
                    presetRefs.current[index] = node;
                  }}
                  type="button"
                  className="cf-chip"
                  role="radio"
                  aria-checked={inputs.preset === id}
                  tabIndex={
                    inputs.preset === id ||
                    (inputs.preset === "custom" && index === 0)
                      ? 0
                      : -1
                  }
                  onClick={() => {
                    setStressOn({
                      tesla: false,
                      insurance: false,
                      offline: false,
                      fares: false,
                    });
                    setInputs(applyPreset(inputs, id));
                  }}
                  onKeyDown={(event) => {
                    const next = moveRovingIndex(event, PRESET_IDS.length, index);
                    if (next === null) {
                      return;
                    }
                    const nextId = PRESET_IDS[next];
                    if (!nextId) {
                      return;
                    }
                    setStressOn({
                      tesla: false,
                      insurance: false,
                      offline: false,
                      fares: false,
                    });
                    setInputs(applyPreset(inputs, nextId));
                    presetRefs.current[next]?.focus();
                  }}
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
                onClick={() => {
                  setStressOn({
                    tesla: false,
                    insurance: false,
                    offline: false,
                    fares: false,
                  });
                  setInputs(resetToEp32Base());
                }}
              >
                {FLEET_RESET_LABEL}
              </button>
            </div>
            <p className="cf-caption mt-2 text-sm">
              {inputs.preset === "custom"
                ? "Custom operating assumptions"
                : `${FLEET_PRESETS[inputs.preset].paidMilesPerDay} paid miles · ${formatFleetUsd(FLEET_PRESETS[inputs.preset].farePerPaidMile, 2)} fare`}
            </p>

            <div className="cf-toggle mt-3">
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
            </div>

            <SliderField
              id="paid-miles"
              label="Paid miles / day"
              min={FLEET_RANGES.paidMilesPerDay.min}
              max={FLEET_RANGES.paidMilesPerDay.max}
              step={1}
              value={inputs.paidMilesPerDay}
              unit="miles/day"
              onChange={(value) =>
                update({ rideMode: "miles", paidMilesPerDay: value })
              }
            />
            <SliderField
              id="fare"
              label="Fare per paid mile"
              min={FLEET_RANGES.farePerPaidMile.min}
              max={FLEET_RANGES.farePerPaidMile.max}
              step={0.01}
              value={roundDisplay(inputs.farePerPaidMile, 2)}
              unit="$"
              onChange={(value) =>
                update({ farePerPaidMile: roundDisplay(value, 2) })
              }
            />
            <SliderField
              id="tesla"
              label="Tesla's cut"
              min={0}
              max={100}
              step={1}
              value={roundDisplay(inputs.teslaShare * 100, 0)}
              unit="%"
              onChange={(value) => update({ teslaShare: value / 100 })}
            />
            <SliderField
              id="insurance"
              label="Insurance / year"
              min={FLEET_RANGES.insuranceAnnual.min}
              max={FLEET_RANGES.insuranceAnnual.max}
              step={50}
              value={inputs.insuranceAnnual}
              unit="$"
              onChange={(value) => update({ insuranceAnnual: value })}
            />

            <div className="cf-stress">
              <p className="cf-caption text-sm">{FLEET_STRESS_LABEL}</p>
              <div className="cf-picks mt-2">
                {(
                  [
                    ["tesla", FLEET_STRESS_TESLA],
                    ["insurance", FLEET_STRESS_INSURANCE],
                    ["offline", FLEET_STRESS_OFFLINE],
                    ["fares", FLEET_STRESS_FARES],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className="cf-chip"
                    aria-pressed={stressOn[id]}
                    onClick={() => toggleStress(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <details className="cf-card mt-4">
              <summary className="cursor-pointer font-semibold">
                Advanced assumptions
              </summary>
              <SliderField
                id="price"
                label="Vehicle price"
                min={FLEET_RANGES.price.min}
                max={FLEET_RANGES.price.max}
                step={10}
                value={inputs.price}
                onChange={(value) => update({ price: value })}
              />
              <label className="mt-3 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={inputs.includeDestinationFee}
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
                  First buyer extras {formatFleetUsd(FLEET_FIRST_BUYER_EXTRAS, 2)}
                </button>
              </p>
              <SliderField
                id="extra"
                label="Extra purchase costs"
                min={0}
                max={15000}
                step={1}
                value={inputs.extraPurchaseCosts}
                onChange={(value) => update({ extraPurchaseCosts: value })}
              />
              {inputs.purchaseMode === "financed" ? (
                <>
                  <SliderField
                    id="down"
                    label="Down payment"
                    min={0}
                    max={100}
                    step={1}
                    value={roundDisplay(inputs.downPaymentPct * 100, 0)}
                    onChange={(value) => update({ downPaymentPct: value / 100 })}
                  />
                  <SliderField
                    id="apr"
                    label="Loan APR"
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
                          termMonths: Number(
                            event.target.value,
                          ) as FleetInputs["termMonths"],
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
                label="Empty-mile share"
                min={0}
                max={80}
                step={1}
                value={roundDisplay(inputs.emptyShare * 100, 0)}
                onChange={(value) => update({ emptyShare: value / 100 })}
              />
              <SliderField
                id="days"
                label="Operating days / year"
                min={0}
                max={365}
                step={1}
                value={inputs.operatingDays}
                onChange={(value) => update({ operatingDays: value })}
              />
              <SliderField
                id="sub"
                label="Subscription / month"
                min={0}
                max={1000}
                step={1}
                value={inputs.subscriptionMonthly}
                onChange={(value) => update({ subscriptionMonthly: value })}
              />
              <SliderField
                id="clean"
                label="Cleaning / day"
                min={0}
                max={100}
                step={1}
                value={inputs.cleaningPerDay}
                onChange={(value) => update({ cleaningPerDay: value })}
              />
              <SliderField
                id="kwh"
                label="Electricity price"
                min={0}
                max={2}
                step={0.001}
                value={inputs.electricityPrice}
                onChange={(value) => update({ electricityPrice: value })}
              />
              <SliderField
                id="mpge"
                label="Efficiency MPGe"
                min={80}
                max={300}
                step={1}
                value={inputs.mpge}
                onChange={(value) => update({ mpge: value })}
              />
              <SliderField
                id="reg"
                label="Registration / year"
                min={0}
                max={5000}
                step={1}
                value={inputs.registrationAnnual}
                onChange={(value) => update({ registrationAnnual: value })}
              />
              <SliderField
                id="other"
                label="Other costs / month"
                min={0}
                max={5000}
                step={1}
                value={inputs.otherMonthly}
                onChange={(value) => update({ otherMonthly: value })}
              />
              <SliderField
                id="overhead"
                label="Fleet overhead / month"
                min={0}
                max={20000}
                step={1}
                value={inputs.overheadMonthly}
                onChange={(value) => update({ overheadMonthly: value })}
              />
              <label className="mt-3 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={inputs.rideMode === "rides"}
                  onChange={(event) =>
                    update({
                      rideMode: event.target.checked ? "rides" : "miles",
                      paidMilesPerDay: Math.min(
                        300,
                        inputs.ridesPerDay * inputs.milesPerRide,
                      ),
                    })
                  }
                />
                Enter rides instead of paid miles
              </label>
              {inputs.rideMode === "rides" ? (
                <>
                  <SliderField
                    id="rides"
                    label="Rides / day"
                    min={0}
                    max={100}
                    step={1}
                    value={inputs.ridesPerDay}
                    onChange={(value) => update({ ridesPerDay: value })}
                  />
                  <SliderField
                    id="ride-miles"
                    label="Miles / ride"
                    min={1}
                    max={20}
                    step={0.1}
                    value={inputs.milesPerRide}
                    onChange={(value) => update({ milesPerRide: value })}
                  />
                  {rideCapped ? (
                    <p className="mt-2 text-sm">
                      Ride miles capped at 300 paid miles / day.
                    </p>
                  ) : null}
                </>
              ) : null}
              <label className="cf-field">
                Value left at horizon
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
                label="Planning horizon"
                min={1}
                max={10}
                step={1}
                value={inputs.horizonYears}
                onChange={(value) => update({ horizonYears: value })}
              />
              <label className="mt-3 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={inputs.taxEnabled}
                  onChange={(event) =>
                    update({ taxEnabled: event.target.checked })
                  }
                />
                Income-tax reserve
              </label>
              {inputs.taxEnabled ? (
                <SliderField
                  id="tax"
                  label="Tax rate"
                  min={0}
                  max={60}
                  step={1}
                  value={roundDisplay(inputs.taxRate * 100, 0)}
                  onChange={(value) => update({ taxRate: value / 100 })}
                />
              ) : null}
            </details>
          </div>

          <aside className="cf-card cf-sticky" id="fleet-results">
            <div className="cf-toggle">
              <button
                type="button"
                className="cf-chip"
                aria-pressed={scope === "fleet"}
                onClick={() => setScope("fleet")}
              >
                Fleet
              </button>
              <button
                type="button"
                className="cf-chip"
                aria-pressed={scope === "car"}
                onClick={() => setScope("car")}
              >
                Per car
              </button>
            </div>
            <div className="cf-period-toggle mt-2">
              <button
                type="button"
                className="cf-chip"
                aria-pressed={period === "month"}
                onClick={() => setPeriod("month")}
              >
                Monthly
              </button>
              <button
                type="button"
                className="cf-chip"
                aria-pressed={period === "year"}
                onClick={() => setPeriod("year")}
              >
                Annual
              </button>
            </div>
            <p className="sr-only" id={liveId} aria-live="polite">
              {liveText}
            </p>
            <p className="cf-eyebrow mt-3">
              {FLEET_ODOMETER_LABEL} · {scope === "fleet" ? "fleet" : "per car"} ·{" "}
              {period === "month" ? "per month" : "per year"}
              {inputs.taxEnabled
                ? ` · after ${Math.round(inputs.taxRate * 100)}% tax reserve`
                : " · before income tax"}
            </p>
            <div>
              <Odometer value={headline} reduced={reduced || paused} />
            </div>
            <div className="cf-kpis">
              <div className="cf-kpi">
                <span>Full-cost payback</span>
                <strong>{snapshot.payback.fullCostLabel}</strong>
              </div>
              <div className="cf-kpi">
                <span>Break-even miles</span>
                <strong>
                  {snapshot.breakEven.paidMilesPerDay === null
                    ? snapshot.breakEven.message
                    : roundDisplay(snapshot.breakEven.paidMilesPerDay, 1)}
                </strong>
              </div>
              <div className="cf-kpi">
                <span>Paycheck coverage</span>
                <strong>{paycheckCoverage}</strong>
              </div>
            </div>
            {snapshot.upfrontCash > 0 ? (
              <dl className="mt-3 grid gap-1 text-sm">
                <div className="flex justify-between gap-3">
                  <dt>Upfront-cash payback</dt>
                  <dd>{snapshot.payback.upfrontCashLabel}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Cash-on-cash</dt>
                  <dd>{snapshot.returns.cashOnCashLabel}</dd>
                </div>
              </dl>
            ) : null}
            <p className="mt-3 text-sm">
              Cash yield {formatFleetPct(snapshot.returns.cashYield, 1)}
              {snapshot.returns.remainingValueAssumedZero
                ? ` · Horizon ROI ${formatFleetPct(snapshot.returns.horizonRoi, 1)} (${FLEET_NO_VALUE_LEFT})`
                : ` · Horizon ROI ${formatFleetPct(snapshot.returns.horizonRoi, 1)}`}
            </p>
            <button
              type="button"
              className="cf-btn mt-4"
              onClick={() => void sharePlan()}
            >
              {FLEET_SEND_BUDDY}
            </button>
            <div className="cf-export mt-2" ref={exportRef}>
              <button
                type="button"
                className="cf-btn cf-btn-ghost"
                aria-expanded={exportOpen}
                aria-haspopup="true"
                onClick={() => setExportOpen((value) => !value)}
              >
                Export
              </button>
              {exportOpen ? (
                <div className="cf-export-menu">
                  <button
                    type="button"
                    className="cf-chip"
                    onClick={() => drawReceiptPng({ snapshot, landscape: false })}
                  >
                    {FLEET_DOWNLOAD_PNG}
                  </button>
                  <button
                    type="button"
                    className="cf-chip"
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
                  <button
                    type="button"
                    className="cf-chip"
                    onClick={() =>
                      void navigator.clipboard
                        .writeText(buildFleetPlanSummary(snapshot))
                        .then(() => setToast("Summary copied."))
                    }
                  >
                    {FLEET_COPY_SUMMARY}
                  </button>
                </div>
              ) : null}
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={inputs.includePaycheckInLink}
                onChange={(event) =>
                  update({ includePaycheckInLink: event.target.checked })
                }
              />
              {FLEET_INCLUDE_PAYCHECK}
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => {
                  const on = event.target.checked;
                  setRemember(on);
                  if (!on) {
                    safeStorageRemove(FLEET_REMEMBER_STORAGE_KEY);
                  }
                }}
              />
              {FLEET_REMEMBER_LABEL}
            </label>
            <p className="cf-toast" aria-live="polite">
              {toast}
            </p>
          </aside>
        </div>
      </section>

      <section className="cf-band" aria-label="Insights">
        <div className="cf-wrap">
          <div className="cf-tabs" role="tablist" aria-label="Insights">
            {INSIGHT_TABS.map(([id, label], index) => (
              <button
                key={id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                id={`${tabBaseId}-${id}`}
                className="cf-chip cf-tab"
                role="tab"
                aria-selected={tab === id}
                aria-controls={`${tabBaseId}-${id}-panel`}
                tabIndex={tab === id ? 0 : -1}
                onClick={() => setTab(id)}
                onKeyDown={(event) => {
                  const next = moveRovingIndex(event, INSIGHT_TABS.length, index);
                  if (next === null) {
                    return;
                  }
                  const nextTab = INSIGHT_TABS[next];
                  if (!nextTab) {
                    return;
                  }
                  setTab(nextTab[0]);
                  tabRefs.current[next]?.focus();
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "money" ? (
            <div
              role="tabpanel"
              id={`${tabBaseId}-money-panel`}
              aria-labelledby={`${tabBaseId}-money`}
            >
              <WaterfallChart steps={waterfall} />
            </div>
          ) : null}

          {tab === "payback" ? (
            <div
              className="mt-4"
              role="tabpanel"
              id={`${tabBaseId}-payback-panel`}
              aria-labelledby={`${tabBaseId}-payback`}
            >
              <PaybackCurve
                schedule={snapshot.schedule}
                horizonMonths={inputs.horizonYears * 12}
                scrubMonth={scrubMonth}
                fullCostMonths={snapshot.payback.fullCostMonths}
              />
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
              <p className="mt-2 text-sm">
                Month {scrubMonth}: position{" "}
                {formatFleetUsd(scrub?.cumulativePosition ?? 0)} · loan{" "}
                {formatFleetUsd(scrub?.remainingBalance ?? 0)}
              </p>
            </div>
          ) : null}

          {tab === "paycheck" ? (
            <div
              className="mt-4"
              role="tabpanel"
              id={`${tabBaseId}-paycheck-panel`}
              aria-labelledby={`${tabBaseId}-paycheck`}
            >
              <label className="cf-field">
                Paycheck to replace
                <input
                  type="number"
                  min={0}
                  value={inputs.paycheckAmount ?? ""}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    update({
                      paycheckAmount:
                        event.target.value === ""
                          ? null
                          : Number(event.target.value),
                    })
                  }
                />
              </label>
              <select
                aria-label="Paycheck period"
                value={inputs.paycheckPeriod}
                onChange={(event) =>
                  update({
                    paycheckPeriod:
                      event.target.value === "month" ? "month" : "year",
                  })
                }
              >
                <option value="month">Month</option>
                <option value="year">Year</option>
              </select>
              {snapshot.paycheck.carsNeeded !== null ? (
                <p className="mt-3">Cars needed: {snapshot.paycheck.carsNeeded}</p>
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
              <div className="cf-meter mt-3">
                <span
                  style={{
                    transform: `scaleX(${Math.min(
                      1,
                      Math.max(0, snapshot.paycheck.meterRatio ?? 0),
                    )})`,
                  }}
                />
              </div>
            </div>
          ) : null}

          {tab === "sensitivity" && grid ? (
            <div
              className="mt-4"
              role="tabpanel"
              id={`${tabBaseId}-sensitivity-panel`}
              aria-labelledby={`${tabBaseId}-sensitivity`}
            >
              <div className="grid gap-3 sm:grid-cols-3">
                {comparison.map((row) => (
                  <article key={row.id} className="cf-card">
                    <h3>{row.label}</h3>
                    <p className="cf-num">{formatFleetUsd(row.net)} / year</p>
                  </article>
                ))}
              </div>
              <button
                type="button"
                className="cf-chip mt-3"
                onClick={() => setGridSize((size) => (size === 5 ? 3 : 5))}
              >
                {gridSize === 5 ? "Show 3 × 3 grid" : "Show 5 × 5 grid"}
              </button>
              <div className="cf-table-wrap mt-3">
                <table>
                  <caption className="sr-only">
                    Paid miles and fare sensitivity
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Miles \ Fare</th>
                      {grid.fareAxis.map((fare, col) => (
                        <th key={`fare-${col}`} scope="col">
                          {formatFleetUsd(fare, 2)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {grid.milesAxis.map((miles, row) => (
                      <tr key={`mile-${row}`}>
                        <th scope="row">{roundDisplay(miles, 0)}</th>
                        {grid.cells[row]?.map((net, col) => (
                          <td key={`cell-${row}-${col}`} className="cf-num">
                            {formatFleetUsd(net)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TornadoChart rows={tornado} />
            </div>
          ) : null}
        </div>
      </section>

      <section className="cf-band cf-cream">
        <div className="cf-wrap">
          <details>
            <summary className="cursor-pointer font-semibold">Sources</summary>
            <ul className="mt-3 space-y-2 text-sm">
              {FLEET_SOURCES.map((source) => (
                <li key={source.id}>
                  {source.tag}:{" "}
                  {source.href ? (
                    <a className="text-link" href={source.href}>
                      {source.label}
                    </a>
                  ) : (
                    source.label
                  )}
                </li>
              ))}
            </ul>
          </details>
          <p className="mt-4 text-sm">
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
          {afterSources}
        </div>
      </section>

      <div className={`cf-sticky-bar ${stripInView ? "" : "is-needed"}`.trim()}>
        <p className="cf-num">
          Net / mo {formatFleetUsd(snapshot.fleet.headlineNet / 12)}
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
  min,
  max,
  step,
  value,
  unit,
  onChange,
}: {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  const unitSuffix = unit ? ` ${unit}` : "";
  return (
    <div className="cf-field">
      <label htmlFor={id}>{label}</label>
      <div className="cf-field-row">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={`${label}${unitSuffix}`}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <input
          aria-label={`${label} value${unitSuffix}`}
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
