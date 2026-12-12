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

export type IframeOriginStatus = "same-origin" | "cross-origin";

export interface IframeLike {
  readonly contentDocument?: unknown;
  readonly contentWindow?: {
    readonly location?: {
      readonly href?: unknown;
    } | null;
  } | null;
}

export type GateLoadAction = "unlock" | "ignore";
export type FormLoadAction = "redirect" | "ignore";

export interface IframeLoadDecisionInput {
  hasLoadedBefore: boolean;
  iframe: IframeLike | null | undefined;
  alreadyHandled?: boolean;
  pendingSubmit?: boolean;
}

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

export function inspectIframeOrigin(
  iframe: IframeLike | null | undefined
): IframeOriginStatus {
  if (!iframe) {
    return "same-origin";
  }

  let doc: unknown;
  try {
    doc = iframe.contentDocument;
  } catch {
    return "cross-origin";
  }

  if (doc === null || doc === undefined) {
    return "cross-origin";
  }

  let win: IframeLike["contentWindow"];
  try {
    win = iframe.contentWindow;
  } catch {
    return "cross-origin";
  }

  if (!win) {
    return "cross-origin";
  }

  let loc: { readonly href?: unknown } | null | undefined;
  try {
    loc = win.location;
  } catch {
    return "cross-origin";
  }

  if (!loc) {
    return "cross-origin";
  }

  let href: unknown;
  try {
    href = loc.href;
  } catch {
    return "cross-origin";
  }

  if (typeof href !== "string" || href.length === 0) {
    return "cross-origin";
  }

  return "same-origin";
}

export function decideGateLoadAction(
  input: IframeLoadDecisionInput
): GateLoadAction {
  if (input.alreadyHandled || !input.hasLoadedBefore) {
    return "ignore";
  }
  return inspectIframeOrigin(input.iframe) === "cross-origin"
    ? "unlock"
    : "ignore";
}

export function decideFormLoadAction(
  input: IframeLoadDecisionInput
): FormLoadAction {
  if (input.alreadyHandled || !input.hasLoadedBefore) {
    return "ignore";
  }
  return inspectIframeOrigin(input.iframe) === "cross-origin"
    ? "redirect"
    : "ignore";
}
