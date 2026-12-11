import type { HouseholdAuditInput } from "@/lib/rate-audit/types";

export const RATE_AUDIT_STORAGE_KEY = "dad_ledger_rate_audit_v1";

export interface StoredAuditState {
  version: 1;
  savedAt: string;
  input: HouseholdAuditInput;
}

function getSafeStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function saveAuditState(input: HouseholdAuditInput): boolean {
  const storage = getSafeStorage();
  if (!storage) {
    return false;
  }
  try {
    const payload: StoredAuditState = {
      version: 1,
      savedAt: new Date().toISOString(),
      input,
    };
    storage.setItem(RATE_AUDIT_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadAuditState(): StoredAuditState | null {
  const storage = getSafeStorage();
  if (!storage) {
    return null;
  }
  try {
    const raw = storage.getItem(RATE_AUDIT_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<StoredAuditState>;
    if (parsed.version !== 1 || !parsed.input) {
      return null;
    }
    return parsed as StoredAuditState;
  } catch {
    return null;
  }
}

export function eraseAuditState(): boolean {
  const storage = getSafeStorage();
  if (!storage) {
    return false;
  }
  try {
    storage.removeItem(RATE_AUDIT_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
