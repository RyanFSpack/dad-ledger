"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
} from "react";
import Link from "next/link";
import { AnimatedNumber } from "@/components/animated-number";
import { ScrollReveal } from "@/components/scroll-reveal";
import {
  auditCtaCopy,
  buildShareSummary,
  chooseSquareValue,
  clampClockAge,
  clampClockMonthly,
  CLOCK_DEFAULT_SEED_ON,
  CLOCK_MILESTONE_AGES,
  CLOCK_MONTHLY_MAX,
  CLOCK_MONTHLY_MIN,
  CLOCK_MONTHLY_STEP,
  CLOCK_NAME_MAX_LENGTH,
  CLOCK_RATE_PRESETS,
  CLOCK_SQUARE_GAP_PX,
  CLOCK_SQUARE_MIN_PX,
  clockRatePreset,
  defaultClockInputs,
  formatClockUsd,
  formatReceiptDate,
  formatSquareLegend,
  formatTimer,
  formatWaitPenaltyCallout,
  growthShareCopy,
  growthSharePercent,
  maxSquaresForWidth,
  preferredSquarePx,
  projectionForMilestone,
  realLifeDisplayName,
  receiptDisplayName,
  snapshotClock,
  squaresForAmount,
  type ClockMilestoneAge,
  type ClockRateId,
  type ClockSquareValue,
} from "@/lib/compounding-clock";

type ViewMode = "dollars" | "real-life";

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function subscribeToNothing() {
  return () => {};
}

function getClientDateLabel() {
  return formatReceiptDate(new Date());
}

function getServerDateLabel() {
  return "";
}

function drawScaleGrid({
  canvas,
  principal,
  growth,
  squareValue,
  flashCount,
  fillProgress,
}: {
  canvas: HTMLCanvasElement;
  principal: number;
  growth: number;
  squareValue: ClockSquareValue;
  flashCount: number;
  fillProgress: number;
}) {
  const parentWidth = canvas.parentElement?.clientWidth ?? 375;
  const principalSquares = squaresForAmount(principal, squareValue);
  const growthSquares = squaresForAmount(growth, squareValue);
  const filledSquares = Math.round(
    (principalSquares + growthSquares) * Math.min(1, Math.max(0, fillProgress)),
  );
  const totalSquares = Math.max(1, principalSquares + growthSquares + flashCount);
  const layout = maxSquaresForWidth(
    parentWidth,
    preferredSquarePx(parentWidth),
    CLOCK_SQUARE_GAP_PX,
  );
  const columns = layout.columns;
  const squarePx = Math.max(CLOCK_SQUARE_MIN_PX, layout.squarePx);
  const rows = Math.ceil(totalSquares / columns);
  const cssWidth = parentWidth;
  const cssHeight =
    rows * squarePx + Math.max(0, rows - 1) * CLOCK_SQUARE_GAP_PX;
  const dpr = window.devicePixelRatio || 1;

  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssWidth, cssHeight);

  for (let index = 0; index < totalSquares; index += 1) {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const x = col * (squarePx + CLOCK_SQUARE_GAP_PX);
    const y = row * (squarePx + CLOCK_SQUARE_GAP_PX);
    if (index < principalSquares) {
      if (index >= filledSquares) {
        continue;
      }
      ctx.fillStyle = "#e2e8f0";
    } else if (index < principalSquares + growthSquares) {
      if (index >= filledSquares) {
        continue;
      }
      ctx.fillStyle = "#D4AF37";
    } else {
      ctx.fillStyle = "#c2410c";
    }
    ctx.fillRect(x, y, squarePx, squarePx);
  }
}

function downloadReceiptPng({
  name,
  dateLabel,
  startAge,
  monthly,
  seedOn,
  rateLabel,
  principal,
  at18,
  at30,
  at65,
  waitCost,
  timer,
}: {
  name: string;
  dateLabel: string;
  startAge: number;
  monthly: number;
  seedOn: boolean;
  rateLabel: string;
  principal: number;
  at18: number;
  at30: number;
  at65: number;
  waitCost: number;
  timer: string;
}) {
  const canvas = document.createElement("canvas");
  const width = 720;
  const height = 1180;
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

  const left = 70;
  const right = width - 70;
  const top = 70;
  const bottom = height - 70;

  ctx.fillStyle = "#FAF8F5";
  ctx.beginPath();
  ctx.moveTo(left, top + 18);
  for (let x = left; x <= right; x += 16) {
    ctx.lineTo(x, top + ((x / 16) % 2 === 0 ? 0 : 18));
  }
  ctx.lineTo(right, bottom - 18);
  for (let x = right; x >= left; x -= 16) {
    ctx.lineTo(x, bottom - ((x / 16) % 2 === 0 ? 0 : 18));
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#14211c";
  ctx.font = "700 22px Georgia, serif";
  ctx.fillText("THE DAD LEDGER · FAMILY LEDGER RECEIPT", left + 28, top + 64);
  ctx.font = "16px sans-serif";
  ctx.fillText(dateLabel, left + 28, top + 94);
  ctx.fillText("dadledger.com/tools/compounding-clock", left + 28, top + 118);
  ctx.fillText(`For: ${name}`, left + 28, top + 156);

  const rows: Array<[string, string]> = [
    ["Child's Starting Age", String(startAge)],
    ["Monthly Habit (to 18)", `${formatClockUsd(monthly)}/mo`],
    ["Trump Account $1,000 Seed", seedOn ? "Yes" : "No"],
    ["Illustrative Rate", rateLabel],
    ["Total Put In", formatClockUsd(principal)],
    ["Projected at 18", formatClockUsd(at18)],
    ["Projected at 30", formatClockUsd(at30)],
    ["Projected at 65", formatClockUsd(at65)],
    ["Cost of Waiting 5 Years", formatClockUsd(waitCost)],
    ["Time on Page", timer],
  ];

  let y = top + 210;
  ctx.font = "16px sans-serif";
  for (const [label, value] of rows) {
    ctx.fillStyle = "#3e4a45";
    ctx.fillText(label, left + 28, y);
    ctx.fillStyle = "#14211c";
    ctx.textAlign = "right";
    ctx.fillText(value, right - 28, y);
    ctx.textAlign = "left";
    y += 42;
  }

  ctx.save();
  ctx.translate(width - 210, top + 150);
  ctx.rotate((-18 * Math.PI) / 180);
  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 168, 54);
  ctx.fillStyle = "#D4AF37";
  ctx.font = "700 13px sans-serif";
  ctx.fillText("VERIFIED · BANK OF DAD", 10, 32);
  ctx.restore();

  ctx.fillStyle = "#3e4a45";
  ctx.font = "14px sans-serif";
  ctx.fillText(
    "Education, not financial advice. Illustrative compounding math, not a guarantee.",
    left + 28,
    bottom - 48,
    right - left - 56,
  );

  const link = document.createElement("a");
  link.download = "dad-ledger-compounding-clock-receipt.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function CompoundingClockApp({
  initialAge,
  initialMonthly,
}: {
  initialAge: number;
  initialMonthly: number;
}) {
  const ageId = useId();
  const monthlyId = useId();
  const nameId = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previousAgeRef = useRef(clampClockAge(initialAge));

  const [startAge, setStartAge] = useState(clampClockAge(initialAge));
  const [monthly, setMonthly] = useState(clampClockMonthly(initialMonthly));
  const [seedOn, setSeedOn] = useState(CLOCK_DEFAULT_SEED_ON);
  const [rateId, setRateId] = useState<ClockRateId>("7-real");
  const [milestone, setMilestone] = useState<ClockMilestoneAge>(65);
  const [viewMode, setViewMode] = useState<ViewMode>("dollars");
  const [kidName, setKidName] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [flashCount, setFlashCount] = useState(0);
  const [fillProgress, setFillProgress] = useState(1);
  const [copied, setCopied] = useState(false);
  const [receiptSlide, setReceiptSlide] = useState(false);
  const [canvasWidth, setCanvasWidth] = useState(375);
  const previousMilestoneRef = useRef(milestone);
  const dateLabel = useSyncExternalStore(
    subscribeToNothing,
    getClientDateLabel,
    getServerDateLabel,
  );

  const snapshot = useMemo(
    () =>
      snapshotClock(
        defaultClockInputs({
          startAge,
          monthly,
          seedOn,
          rateId,
        }),
      ),
    [startAge, monthly, seedOn, rateId],
  );
  const projection = projectionForMilestone(snapshot, milestone);
  const rate = clockRatePreset(rateId);
  const squareValue = chooseSquareValue({
    balance: Math.max(projection.balance, 1),
    widthPx: canvasWidth,
  });
  const timerLabel = formatTimer(elapsedSeconds);
  const receiptName = receiptDisplayName(kidName);
  const realLifeName = realLifeDisplayName(kidName);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    let visibleSeconds = 0;

    const tick = (now: number) => {
      if (document.visibilityState === "visible") {
        visibleSeconds += (now - last) / 1000;
        setElapsedSeconds(Math.floor(visibleSeconds));
      }
      last = now;
      frame = window.requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      last = performance.now();
    };

    document.addEventListener("visibilitychange", onVisibility);
    frame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const update = () => {
      const width = canvas.parentElement?.clientWidth ?? 375;
      setCanvasWidth(width);
      drawScaleGrid({
        canvas,
        principal: projection.principal,
        growth: projection.growth,
        squareValue,
        flashCount,
        fillProgress,
      });
    };

    update();
    const observer = new ResizeObserver(update);
    if (canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }
    return () => observer.disconnect();
  }, [projection, squareValue, flashCount, fillProgress]);

  useEffect(() => {
    if (previousMilestoneRef.current === milestone) {
      return;
    }
    previousMilestoneRef.current = milestone;

    let frame = 0;
    if (prefersReducedMotion()) {
      frame = window.requestAnimationFrame(() => {
        setFillProgress(1);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    let start = 0;
    const duration = 520;

    const tick = (now: number) => {
      if (start === 0) {
        start = now;
      }
      const t = Math.min(1, (now - start) / duration);
      setFillProgress(t);
      if (t < 1) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [milestone]);

  useEffect(() => {
    const previousAge = previousAgeRef.current;
    previousAgeRef.current = startAge;
    if (startAge <= previousAge) {
      setFlashCount(0);
      return;
    }

    const previousSnapshot = snapshotClock(
      defaultClockInputs({
        startAge: previousAge,
        monthly,
        seedOn,
        rateId,
      }),
    );
    const previousProjection = projectionForMilestone(
      previousSnapshot,
      milestone,
    );
    const previousGrowth = squaresForAmount(
      previousProjection.growth,
      squareValue,
    );
    const nextGrowth = squaresForAmount(projection.growth, squareValue);
    const erased = Math.max(0, previousGrowth - nextGrowth);
    if (erased === 0 || prefersReducedMotion()) {
      setFlashCount(0);
      return;
    }

    setFlashCount(erased);
    const timeout = window.setTimeout(() => setFlashCount(0), 250);
    return () => window.clearTimeout(timeout);
  }, [startAge, monthly, seedOn, rateId, milestone, projection.growth, squareValue]);

  function onAgeChange(event: ChangeEvent<HTMLInputElement>) {
    setStartAge(clampClockAge(Number(event.target.value)));
  }

  function onMonthlyChange(event: ChangeEvent<HTMLInputElement>) {
    setMonthly(clampClockMonthly(Number(event.target.value)));
  }

  async function copySummary() {
    const text = buildShareSummary({
      name: kidName,
      startAge,
      monthly,
      balance65: snapshot.at65.balance,
    });
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  function downloadReceipt() {
    setReceiptSlide(true);
    window.setTimeout(() => {
      downloadReceiptPng({
        name: receiptName,
        dateLabel: dateLabel || formatReceiptDate(new Date()),
        startAge,
        monthly,
        seedOn,
        rateLabel: rate.receiptLabel,
        principal: snapshot.at65.principal,
        at18: snapshot.at18.balance,
        at30: snapshot.at30.balance,
        at65: snapshot.at65.balance,
        waitCost: snapshot.costOfWaitingFiveYears,
        timer: timerLabel,
      });
      setReceiptSlide(false);
    }, prefersReducedMotion() ? 0 : 200);
  }

  return (
    <>
      <section className="cc-band cc-navy" aria-labelledby="clock-numbers-heading">
        <div className="cc-wrap">
          <ScrollReveal>
            <p className="cc-section-label">03 / YOUR NUMBERS</p>
            <h2 id="clock-numbers-heading" className="mt-6 text-4xl sm:text-5xl">
              Set your kid&apos;s clock
            </h2>
            <p className="mt-4 max-w-xl text-lg text-slate-200">
              Keep your eye on one square.
            </p>
            <p className="mt-2 text-sm text-slate-300">Monthly compounding.</p>
          </ScrollReveal>

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
            <form
              className="space-y-6"
              onSubmit={(event) => event.preventDefault()}
            >
              <label className="block" htmlFor={ageId}>
                <span className="text-sm font-semibold">Child&apos;s current age</span>
                <input
                  id={ageId}
                  className="mt-2"
                  max={18}
                  min={0}
                  onChange={onAgeChange}
                  step={1}
                  type="range"
                  value={startAge}
                />
                <span className="mt-1 flex justify-between text-sm text-slate-300">
                  <span>0</span>
                  <span className="cc-num">{startAge}</span>
                  <span>18</span>
                </span>
                <span className="mt-1 block text-sm text-slate-300">
                  Birth to 18.
                </span>
              </label>

              <label className="block" htmlFor={monthlyId}>
                <span className="text-sm font-semibold">
                  Monthly contribution (through age 18)
                </span>
                <input
                  id={monthlyId}
                  className="mt-2"
                  max={CLOCK_MONTHLY_MAX}
                  min={CLOCK_MONTHLY_MIN}
                  onChange={onMonthlyChange}
                  step={CLOCK_MONTHLY_STEP}
                  type="range"
                  value={monthly}
                />
                <span className="cc-num mt-1 block text-sm text-slate-300">
                  {formatClockUsd(monthly)}/mo
                </span>
                <span className="mt-1 block text-sm text-slate-300">
                  $0 to $500. Stops at 18.
                </span>
              </label>

              <fieldset>
                <legend className="text-sm font-semibold">
                  Optional Trump Account $1,000 seed
                </legend>
                <div className="mt-2 flex gap-2">
                  <button
                    aria-pressed={seedOn}
                    className="cc-button cc-button-ghost cc-pill"
                    onClick={() => setSeedOn(true)}
                    type="button"
                  >
                    On
                  </button>
                  <button
                    aria-pressed={!seedOn}
                    className="cc-button cc-button-ghost cc-pill"
                    onClick={() => setSeedOn(false)}
                    type="button"
                  >
                    Off
                  </button>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Optional $1,000 seed. Not every child qualifies.
                </p>
                <p className="mt-2 text-sm">
                  <Link
                    className="underline decoration-[#D4AF37] underline-offset-4"
                    href="/spacex-shares-trump-accounts"
                  >
                    Trump Accounts guide
                  </Link>
                </p>
              </fieldset>

              <fieldset>
                <legend className="text-sm font-semibold">
                  Illustrative annual return
                </legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CLOCK_RATE_PRESETS.map((preset) => (
                    <button
                      aria-pressed={rateId === preset.id}
                      className="cc-button cc-button-ghost cc-pill"
                      key={preset.id}
                      onClick={() => setRateId(preset.id)}
                      type="button"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Illustrative rates. Real is inflation-adjusted.
                </p>
              </fieldset>
            </form>

            <div>
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Milestone age">
                {CLOCK_MILESTONE_AGES.map((age) => (
                  <button
                    aria-selected={milestone === age}
                    className="cc-button cc-button-ghost cc-tab"
                    key={age}
                    onClick={() => setMilestone(age)}
                    role="tab"
                    type="button"
                  >
                    Age {age}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  aria-pressed={viewMode === "dollars"}
                  className="cc-button cc-button-ghost cc-pill"
                  onClick={() => setViewMode("dollars")}
                  type="button"
                >
                  $ Dollars
                </button>
                <button
                  aria-pressed={viewMode === "real-life"}
                  className="cc-button cc-button-ghost cc-pill"
                  onClick={() => setViewMode("real-life")}
                  type="button"
                >
                  Real Life
                </button>
              </div>

              {viewMode === "dollars" ? (
                <p className="mt-4 text-slate-200">
                  Projected balance at the selected age.
                </p>
              ) : (
                <div className="mt-4 space-y-3 text-slate-200">
                  <p>
                    {realLifeName} at age {milestone} could start on:
                  </p>
                  <ul className="list-disc space-y-1 pl-5">
                    <li>
                      $40k+ · A state college tuition buffer
                      {projection.balance >= 40_000 ? " · reached" : ""}
                    </li>
                    <li>
                      $100k+ · A 20% first-home down payment
                      {projection.balance >= 100_000 ? " · reached" : ""}
                    </li>
                    <li>
                      $500k+ / $1M+ · An early retirement cushion
                      {projection.balance >= 1_000_000
                        ? " · $1M+ reached"
                        : projection.balance >= 500_000
                          ? " · $500k+ reached"
                          : ""}
                    </li>
                  </ul>
                  <p className="text-sm text-slate-300">
                    Illustrative picture, not a promise.
                  </p>
                </div>
              )}

              <div className="mt-6">
                <canvas
                  aria-hidden="true"
                  className="block w-full"
                  ref={canvasRef}
                />
              </div>

              <ul className="mt-4 space-y-1 text-sm text-slate-200">
                <li>
                  <span
                    className="cc-legend-swatch"
                    style={{ background: "#e2e8f0" }}
                  />
                  Money put in
                </li>
                <li>
                  <span
                    className="cc-legend-swatch"
                    style={{ background: "#D4AF37" }}
                  />
                  Compounding growth
                </li>
                <li className="cc-num">{formatSquareLegend(squareValue)}</li>
              </ul>

              <dl className="cc-milestone-counters">
                <div>
                  <dt>Age 18</dt>
                  <dd>
                    <AnimatedNumber value={snapshot.at18.balance} />
                  </dd>
                </div>
                <div>
                  <dt>Age 30</dt>
                  <dd>
                    <AnimatedNumber value={snapshot.at30.balance} />
                  </dd>
                </div>
                <div>
                  <dt>Age 65</dt>
                  <dd>
                    <AnimatedNumber value={snapshot.at65.balance} />
                  </dd>
                </div>
              </dl>

              <dl className="mt-6 grid gap-4 sm:grid-cols-3">
                <div>
                  <dt className="text-sm text-slate-300">Total put in</dt>
                  <dd className="cc-num mt-1 text-2xl">
                    <AnimatedNumber value={projection.principal} />
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-300">Compounding growth</dt>
                  <dd className="cc-num mt-1 text-2xl text-[#D4AF37]">
                    <AnimatedNumber value={projection.growth} />
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-300">Projected balance</dt>
                  <dd className="cc-num mt-1 text-2xl">
                    <AnimatedNumber value={projection.balance} />
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-sm text-slate-300">
                {growthShareCopy(growthSharePercent(projection))}
              </p>
              <p
                className={`mt-4 text-base ${flashCount > 0 ? "cc-wait-flash" : "text-slate-100"}`}
              >
                {startAge <= 0 ? (
                  formatWaitPenaltyCallout({
                    years: startAge,
                    amount: snapshot.waitFromBirthAt65,
                  })
                ) : (
                  <>
                    Waiting {startAge} {startAge === 1 ? "year" : "years"} erases{" "}
                    <AnimatedNumber value={snapshot.waitFromBirthAt65} /> in
                    illustrative compounding growth.
                  </>
                )}
              </p>
              <p className="mt-1 text-sm text-slate-300">
                Versus starting at birth. Age 65.
              </p>
              <p className="mt-6 text-sm text-slate-300">
                Illustrative compounding math. Education, not financial advice.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="cc-band cc-cream" aria-labelledby="wait-penalty-heading">
        <div className="cc-wrap">
          <ScrollReveal>
            <p className="cc-section-label">04 / THE WAIT PENALTY</p>
            <h2 id="wait-penalty-heading" className="mt-6 text-4xl sm:text-5xl">
              While you read this page
            </h2>
            <p className="mt-6 text-sm font-semibold text-[#8A6D1F]">
              Time on this page
            </p>
            <p className="cc-num mt-1 text-5xl">{timerLabel}</p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed">
              Years of waiting do not come back.
            </p>
            <p className="mt-8 text-sm font-semibold text-[#8A6D1F]">
              Cost of waiting 5 years
            </p>
            <p className="cc-num mt-1 text-4xl">
              <AnimatedNumber value={snapshot.costOfWaitingFiveYears} />
            </p>
            {startAge >= 14 ? (
              <p className="mt-3 max-w-xl text-base leading-relaxed">
                Waiting 5 years means no monthly habit before 18.
              </p>
            ) : (
              <p className="mt-3 max-w-xl text-base leading-relaxed">
                Start {formatClockUsd(monthly)}/mo five years later. Age 65.
              </p>
            )}
          </ScrollReveal>
        </div>
      </section>

      <section className="cc-band cc-navy" aria-labelledby="receipt-heading">
        <div className="cc-wrap">
          <ScrollReveal>
            <p className="cc-section-label">05 / THE RECEIPT</p>
            <h2 id="receipt-heading" className="mt-6 text-4xl sm:text-5xl">
              Your family&apos;s ledger receipt
            </h2>
            <p className="mt-4 max-w-xl text-lg text-slate-200">
              Print it. Save it. Share it.
            </p>
          </ScrollReveal>

          <div className="mt-8 max-w-md">
            <label className="block text-sm font-semibold" htmlFor={nameId}>
              First name or initial (optional)
            </label>
            <input
              autoComplete="off"
              className="mt-2 w-full rounded-[6px] border border-[#D4AF37]/40 bg-[#111827] px-3 py-2 text-white"
              id={nameId}
              maxLength={CLOCK_NAME_MAX_LENGTH}
              onChange={(event) =>
                setKidName(event.target.value.slice(0, CLOCK_NAME_MAX_LENGTH))
              }
              placeholder="My Kid"
              type="text"
              value={kidName}
            />
            <p className="mt-2 text-sm text-slate-300">
              Stays on your device.
            </p>
          </div>

          <div className="cc-receipt-shell mt-10">
            <svg
              aria-hidden="true"
              className="block w-full"
              viewBox="0 0 400 18"
            >
              <polyline
                fill="#FAF8F5"
                points="0,18 10,0 20,18 30,0 40,18 50,0 60,18 70,0 80,18 90,0 100,18 110,0 120,18 130,0 140,18 150,0 160,18 170,0 180,18 190,0 200,18 210,0 220,18 230,0 240,18 250,0 260,18 270,0 280,18 290,0 300,18 310,0 320,18 330,0 340,18 350,0 360,18 370,0 380,18 390,0 400,18"
              />
            </svg>
            <article
              className={`cc-receipt ${receiptSlide ? "cc-receipt-slide" : ""}`}
            >
              <svg
                aria-hidden="true"
                className="cc-stamp"
                viewBox="0 0 180 64"
              >
                <rect
                  fill="none"
                  height="56"
                  rx="4"
                  stroke="#D4AF37"
                  strokeWidth="3"
                  width="172"
                  x="4"
                  y="4"
                />
                <text
                  fill="#8A6D1F"
                  fontFamily="Georgia, serif"
                  fontSize="13"
                  fontWeight="700"
                  x="16"
                  y="38"
                >
                  VERIFIED · BANK OF DAD
                </text>
              </svg>
              <p className="text-sm font-semibold tracking-wide">
                THE DAD LEDGER · FAMILY LEDGER RECEIPT
              </p>
              <p className="cc-num mt-1 text-sm">{dateLabel}</p>
              <p className="text-sm">dadledger.com/tools/compounding-clock</p>
              <p className="mt-4 font-semibold">For: {receiptName}</p>
              <dl className="mt-6 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt>Child&apos;s Starting Age</dt>
                  <dd className="cc-num">{startAge}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Monthly Habit (to 18)</dt>
                  <dd className="cc-num">{formatClockUsd(monthly)}/mo</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Trump Account $1,000 Seed</dt>
                  <dd>{seedOn ? "Yes" : "No"}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Illustrative Rate</dt>
                  <dd>{rate.receiptLabel}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Total Put In</dt>
                  <dd className="cc-num">
                    {formatClockUsd(snapshot.at65.principal)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Projected at 18</dt>
                  <dd className="cc-num">
                    {formatClockUsd(snapshot.at18.balance)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Projected at 30</dt>
                  <dd className="cc-num">
                    {formatClockUsd(snapshot.at30.balance)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Projected at 65</dt>
                  <dd className="cc-num">
                    {formatClockUsd(snapshot.at65.balance)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Cost of Waiting 5 Years</dt>
                  <dd className="cc-num">
                    {formatClockUsd(snapshot.costOfWaitingFiveYears)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Time on Page</dt>
                  <dd className="cc-num">{timerLabel}</dd>
                </div>
              </dl>
              <p className="mt-6 text-xs leading-relaxed text-[#3e4a45]">
                Education, not financial advice. Illustrative compounding math,
                not a guarantee.
              </p>
            </article>
            <svg
              aria-hidden="true"
              className="block w-full"
              viewBox="0 0 400 18"
            >
              <polyline
                fill="#FAF8F5"
                points="0,0 10,18 20,0 30,18 40,0 50,18 60,0 70,18 80,0 90,18 100,0 110,18 120,0 130,18 140,0 150,18 160,0 170,18 180,0 190,18 200,0 210,18 220,0 230,18 240,0 250,18 260,0 270,18 280,0 290,18 300,0 310,18 320,0 330,18 340,0 350,18 360,0 370,18 380,0 390,18 400,0"
              />
            </svg>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              className="cc-button cc-button-brass"
              onClick={downloadReceipt}
              type="button"
            >
              Download Receipt PNG
            </button>
            <button
              className="cc-button cc-button-ghost"
              onClick={() => {
                void copySummary();
              }}
              type="button"
            >
              Copy Summary for X
            </button>
          </div>
          {copied ? (
            <p className="mt-3 text-sm text-slate-200">Copied. Ready to paste.</p>
          ) : null}

          <p className="mt-10 max-w-2xl text-lg leading-relaxed text-slate-100">
            {auditCtaCopy(monthly)}
          </p>
          <p className="mt-4">
            <Link className="cc-button cc-button-brass" href="/rate-audit">
              Take the free 15-minute Rate &amp; Bill Audit →
            </Link>
          </p>

          <h2 className="mt-14 text-3xl">Keep going</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <Link
                className="underline decoration-[#D4AF37] underline-offset-4"
                href="/spacex-shares-trump-accounts"
              >
                SpaceX shares in Trump Accounts
              </Link>
            </li>
            <li>
              <Link
                className="underline decoration-[#D4AF37] underline-offset-4"
                href="/blog/100k-silent-tax-money-leaks"
              >
                The $100,000 silent tax
              </Link>
            </li>
            <li>
              <Link
                className="underline decoration-[#D4AF37] underline-offset-4"
                href="/tools/savings-yield-gap-calculator"
              >
                Savings Yield Gap Calculator
              </Link>
            </li>
            <li>
              <Link
                className="underline decoration-[#D4AF37] underline-offset-4"
                href="/blog/raise-a-builder-spacex-ownership-part-3"
              >
                Raise a Builder
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
