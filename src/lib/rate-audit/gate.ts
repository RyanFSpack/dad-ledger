import {
  clearUnlockedFlag,
  loadUnlockedFlag,
  saveUnlockedFlag,
  type StorageLike,
} from "@/lib/rate-audit/storage";

export const GATE_FORM_CONTEXT_APP = "app";
export const GATE_IFRAME_SRC = `/kajabi/rate-audit-form.html?ctx=${GATE_FORM_CONTEXT_APP}`;
export const RATE_AUDIT_FORM_PENDING_TYPE = "ledger-rate-audit-form-pending";
export const RATE_AUDIT_FORM_HEIGHT_TYPE = "ledger-rate-audit-form-height";

export interface GateState {
  unlocked: boolean;
  pendingSubmit: boolean;
}

export type GateFormMessage =
  | { kind: "pending" }
  | { kind: "height"; height: number };

export function createInitialGateState(
  storageOverride?: StorageLike | null
): GateState {
  return {
    unlocked: loadUnlockedFlag(storageOverride),
    pendingSubmit: false,
  };
}

export function isValidGateOrigin(
  origin: string,
  expectedOrigin: string
): boolean {
  return Boolean(origin) && Boolean(expectedOrigin) && origin === expectedOrigin;
}

export function isValidGateSource(
  source: unknown,
  expectedSource: unknown
): boolean {
  return expectedSource != null && source === expectedSource;
}

export function parseGateFormMessage(params: {
  origin: string;
  expectedOrigin: string;
  source: unknown;
  expectedSource: unknown;
  data: unknown;
}): GateFormMessage | null {
  const { origin, expectedOrigin, source, expectedSource, data } = params;

  if (!isValidGateOrigin(origin, expectedOrigin)) {
    return null;
  }
  if (!isValidGateSource(source, expectedSource)) {
    return null;
  }
  if (typeof data !== "object" || data === null) {
    return null;
  }

  const record = data as Record<string, unknown>;

  if (
    record.type === RATE_AUDIT_FORM_PENDING_TYPE &&
    record.ctx === GATE_FORM_CONTEXT_APP
  ) {
    return { kind: "pending" };
  }

  if (
    record.type === RATE_AUDIT_FORM_HEIGHT_TYPE &&
    typeof record.height === "number" &&
    Number.isFinite(record.height)
  ) {
    return { kind: "height", height: record.height };
  }

  return null;
}

export function applyGateMessage(
  state: GateState,
  message: GateFormMessage | null
): GateState {
  if (!message || message.kind !== "pending") {
    return state;
  }
  if (state.pendingSubmit) {
    return state;
  }
  return { ...state, pendingSubmit: true };
}

export function completeGateLoad(
  state: GateState,
  storageOverride?: StorageLike | null
): GateState {
  if (!state.pendingSubmit || state.unlocked) {
    return state;
  }
  saveUnlockedFlag(storageOverride);
  return {
    unlocked: true,
    pendingSubmit: false,
  };
}

export function resetGateState(
  storageOverride?: StorageLike | null
): GateState {
  clearUnlockedFlag(storageOverride);
  return {
    unlocked: false,
    pendingSubmit: false,
  };
}
