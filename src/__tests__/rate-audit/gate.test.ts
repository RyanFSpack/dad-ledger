import { describe, expect, it } from "vitest";
import {
  applyGateMessage,
  completeGateLoad,
  createInitialGateState,
  GATE_FORM_CONTEXT_APP,
  parseGateFormMessage,
  RATE_AUDIT_FORM_HEIGHT_TYPE,
  RATE_AUDIT_FORM_PENDING_TYPE,
  resetGateState,
} from "@/lib/rate-audit/gate";
import {
  RATE_AUDIT_UNLOCKED_KEY,
  type StorageLike,
} from "@/lib/rate-audit/storage";

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key) {
      return store.get(key) ?? null;
    },
    setItem(key, value) {
      store.set(key, value);
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

function createThrowingStorage(): StorageLike {
  return {
    getItem() {
      throw new Error("storage unavailable");
    },
    setItem() {
      throw new Error("storage unavailable");
    },
    removeItem() {
      throw new Error("storage unavailable");
    },
  };
}

describe("rate-audit email gate", () => {
  const origin = "https://www.dadledger.com";
  const iframeWindow = { id: "gate-iframe" };

  it("is locked by default when no flag is stored", () => {
    const storage = createMemoryStorage();
    expect(createInitialGateState(storage)).toEqual({
      unlocked: false,
      pendingSubmit: false,
    });
  });

  it("starts unlocked on a return visit when rateAudit.unlocked=true", () => {
    const storage = createMemoryStorage({
      [RATE_AUDIT_UNLOCKED_KEY]: "true",
    });
    expect(createInitialGateState(storage)).toEqual({
      unlocked: true,
      pendingSubmit: false,
    });
  });

  it("unlocks on a valid success message (origin, source, and shape) and persists flag", () => {
    const storage = createMemoryStorage();
    let state = createInitialGateState(storage);

    const parsed = parseGateFormMessage({
      origin,
      expectedOrigin: origin,
      source: iframeWindow,
      expectedSource: iframeWindow,
      data: { type: RATE_AUDIT_FORM_PENDING_TYPE, ctx: GATE_FORM_CONTEXT_APP },
    });
    expect(parsed).toEqual({ kind: "pending" });

    state = applyGateMessage(state, parsed);
    expect(state).toEqual({ unlocked: false, pendingSubmit: true });

    state = completeGateLoad(state, storage);
    expect(state).toEqual({ unlocked: true, pendingSubmit: false });
    expect(storage.getItem(RATE_AUDIT_UNLOCKED_KEY)).toBe("true");
  });

  it("does not unlock on invalid origin, source, or message shape", () => {
    const storage = createMemoryStorage();
    const initial = createInitialGateState(storage);

    const badOrigin = parseGateFormMessage({
      origin: "https://evil.example",
      expectedOrigin: origin,
      source: iframeWindow,
      expectedSource: iframeWindow,
      data: { type: RATE_AUDIT_FORM_PENDING_TYPE, ctx: GATE_FORM_CONTEXT_APP },
    });
    expect(badOrigin).toBeNull();

    const badSource = parseGateFormMessage({
      origin,
      expectedOrigin: origin,
      source: { id: "other-window" },
      expectedSource: iframeWindow,
      data: { type: RATE_AUDIT_FORM_PENDING_TYPE, ctx: GATE_FORM_CONTEXT_APP },
    });
    expect(badSource).toBeNull();

    const missingCtx = parseGateFormMessage({
      origin,
      expectedOrigin: origin,
      source: iframeWindow,
      expectedSource: iframeWindow,
      data: { type: RATE_AUDIT_FORM_PENDING_TYPE },
    });
    expect(missingCtx).toBeNull();

    const wrongType = parseGateFormMessage({
      origin,
      expectedOrigin: origin,
      source: iframeWindow,
      expectedSource: iframeWindow,
      data: { type: "other-event", ctx: GATE_FORM_CONTEXT_APP },
    });
    expect(wrongType).toBeNull();

    const nonObject = parseGateFormMessage({
      origin,
      expectedOrigin: origin,
      source: iframeWindow,
      expectedSource: iframeWindow,
      data: "ledger-rate-audit-form-pending",
    });
    expect(nonObject).toBeNull();

    // Height message does not mark pendingSubmit or unlock
    const heightMsg = parseGateFormMessage({
      origin,
      expectedOrigin: origin,
      source: iframeWindow,
      expectedSource: iframeWindow,
      data: { type: RATE_AUDIT_FORM_HEIGHT_TYPE, height: 520 },
    });
    expect(heightMsg).toEqual({ kind: "height", height: 520 });

    let state = applyGateMessage(initial, heightMsg);
    state = completeGateLoad(state, storage);
    expect(state.unlocked).toBe(false);
    expect(storage.getItem(RATE_AUDIT_UNLOCKED_KEY)).toBeNull();
  });

  it("clears the unlocked flag on erase/reset", () => {
    const storage = createMemoryStorage({
      [RATE_AUDIT_UNLOCKED_KEY]: "true",
    });

    const reset = resetGateState(storage);
    expect(reset).toEqual({ unlocked: false, pendingSubmit: false });
    expect(storage.getItem(RATE_AUDIT_UNLOCKED_KEY)).toBeNull();
  });

  it("falls back to locked without throwing when storage is unavailable", () => {
    expect(createInitialGateState(null)).toEqual({
      unlocked: false,
      pendingSubmit: false,
    });

    const throwing = createThrowingStorage();
    expect(() => createInitialGateState(throwing)).not.toThrow();
    expect(createInitialGateState(throwing)).toEqual({
      unlocked: false,
      pendingSubmit: false,
    });

    const pending = applyGateMessage(createInitialGateState(throwing), {
      kind: "pending",
    });
    expect(() => completeGateLoad(pending, throwing)).not.toThrow();
    expect(completeGateLoad(pending, throwing)).toEqual({
      unlocked: true,
      pendingSubmit: false,
    });
    expect(() => resetGateState(throwing)).not.toThrow();
  });
});
