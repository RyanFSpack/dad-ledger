import { roundDisplay } from "@/lib/cybercab-fleet";

export type PaybackChartPad = {
  width: number;
  height: number;
  padLeft: number;
  padRight: number;
  padTop: number;
  padBottom: number;
};

export const PAYBACK_CHART_PAD: PaybackChartPad = {
  width: 640,
  height: 260,
  padLeft: 12,
  padRight: 12,
  padTop: 22,
  padBottom: 16,
};

export function paybackChartX(
  month: number,
  horizonMonths: number,
  pad: PaybackChartPad = PAYBACK_CHART_PAD,
): number {
  const plotWidth = pad.width - pad.padLeft - pad.padRight;
  return pad.padLeft + (month / Math.max(horizonMonths, 1)) * plotWidth;
}

export function paybackChartY(
  value: number,
  minVal: number,
  maxVal: number,
  pad: PaybackChartPad = PAYBACK_CHART_PAD,
): number {
  const span = Math.max(maxVal - minVal, 1);
  const plotHeight = pad.height - pad.padTop - pad.padBottom;
  return pad.padTop + ((maxVal - value) / span) * plotHeight;
}

export function paybackMarkerPoint({
  fullCostMonths,
  horizonMonths,
  minVal,
  maxVal,
  pad = PAYBACK_CHART_PAD,
}: {
  fullCostMonths: number | null;
  horizonMonths: number;
  minVal: number;
  maxVal: number;
  pad?: PaybackChartPad;
}): { x: number; y: number } | null {
  if (
    fullCostMonths === null ||
    fullCostMonths < 0 ||
    fullCostMonths > horizonMonths
  ) {
    return null;
  }
  return {
    x: paybackChartX(fullCostMonths, horizonMonths, pad),
    y: paybackChartY(0, minVal, maxVal, pad),
  };
}

export function paybackMarkerLabel(fullCostMonths: number): string {
  return `Payback · ${roundDisplay(fullCostMonths, 1)} mo`;
}

export function clampPaybackLabelX(
  x: number,
  pad: PaybackChartPad = PAYBACK_CHART_PAD,
  labelWidth = 108,
): number {
  const min = pad.padLeft;
  const max = pad.width - pad.padRight - labelWidth;
  const preferRight = x < pad.width * 0.45 ? x + 8 : x - labelWidth / 2;
  return Math.min(Math.max(preferRight, min), Math.max(min, max));
}

export function compactFleetUsd(value: number): string {
  const rounded = roundDisplay(value, 0);
  const sign = rounded < 0 ? "−" : "";
  const abs = Math.abs(rounded);
  if (abs >= 1000) {
    const thousands = abs / 1000;
    const digits = thousands >= 10 || Number.isInteger(thousands) ? 0 : 1;
    const compact = roundDisplay(thousands, digits);
    return `${sign}$${compact}k`;
  }
  return `${sign}$${abs}`;
}

export function uniqueAxisTicks(values: number[]): number[] {
  const ticks: number[] = [];
  for (const value of values) {
    if (!ticks.some((tick) => Math.abs(tick - value) < 1e-9)) {
      ticks.push(value);
    }
  }
  return ticks;
}

export function paybackYTicks(minVal: number, maxVal: number): number[] {
  return uniqueAxisTicks([minVal, 0, maxVal]);
}

export function paybackYearTicks(horizonYears: number): number[] {
  const years = Math.max(1, Math.round(horizonYears));
  if (years <= 5) {
    return Array.from({ length: years + 1 }, (_, year) => year);
  }
  const ticks = [0];
  const step = years <= 8 ? 2 : 2;
  for (let year = step; year < years; year += step) {
    ticks.push(year);
  }
  if (ticks[ticks.length - 1] !== years) {
    ticks.push(years);
  }
  return ticks;
}

export function tornadoBarSides(
  low: number,
  high: number,
): { downside: number; upside: number } {
  return {
    downside: Math.min(0, low, high),
    upside: Math.max(0, low, high),
  };
}

export function waterfallBarLayout(
  left: number,
  width: number,
): { leftPct: number; widthPct: number } {
  const widthPct = Math.min(100, Math.max(2, width * 100));
  const leftPct = Math.min(Math.max(0, left * 100), 100 - widthPct);
  return { leftPct, widthPct };
}

export function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

export function loanEndMarkerVisible({
  financed,
  loanAmount,
  termMonths,
  horizonMonths,
}: {
  financed: boolean;
  loanAmount: number;
  termMonths: number;
  horizonMonths: number;
}): boolean {
  return financed && loanAmount > 0 && termMonths <= horizonMonths;
}
