import {
  type FleetInputs,
} from "@/data/cybercab-fleet";
import {
  dropFareBy25Percent,
  sanitizeFleetInputs,
} from "@/lib/cybercab-fleet";

export type FleetStressId = "tesla" | "insurance" | "offline" | "fares";

export type FleetStressField =
  | "teslaShare"
  | "insuranceAnnual"
  | "operatingDays"
  | "farePerPaidMile";

export type FleetStressBackup = {
  before: number;
  applied: number;
};

export type FleetStressState = Partial<Record<FleetStressId, FleetStressBackup>>;

export const FLEET_STRESS_IDS: FleetStressId[] = [
  "tesla",
  "insurance",
  "offline",
  "fares",
];

export const FLEET_STRESS_FIELDS: Record<FleetStressId, FleetStressField> = {
  tesla: "teslaShare",
  insurance: "insuranceAnnual",
  offline: "operatingDays",
  fares: "farePerPaidMile",
};

export function emptyFleetStressState(): FleetStressState {
  return {};
}

export function isFleetStressActive(
  state: FleetStressState,
  id: FleetStressId,
): boolean {
  return state[id] !== undefined;
}

function fieldValue(inputs: FleetInputs, id: FleetStressId): number {
  const field = FLEET_STRESS_FIELDS[id];
  switch (field) {
    case "teslaShare":
      return inputs.teslaShare;
    case "insuranceAnnual":
      return inputs.insuranceAnnual;
    case "operatingDays":
      return inputs.operatingDays;
    case "farePerPaidMile":
      return inputs.farePerPaidMile;
    default: {
      const exhaustive: never = field;
      return exhaustive;
    }
  }
}

export function proposedStressPatch(
  inputs: FleetInputs,
  id: FleetStressId,
): Partial<FleetInputs> {
  switch (id) {
    case "tesla":
      return { teslaShare: 0.5 };
    case "insurance":
      return { insuranceAnnual: inputs.insuranceAnnual * 2 };
    case "offline":
      return { operatingDays: Math.max(0, inputs.operatingDays - 21) };
    case "fares":
      return { farePerPaidMile: dropFareBy25Percent(inputs.farePerPaidMile) };
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

export function canEnableFleetStress(
  inputs: FleetInputs,
  id: FleetStressId,
): boolean {
  if (id === "tesla" && inputs.teslaShare >= 0.5) {
    return false;
  }
  const next = sanitizeFleetInputs({
    ...inputs,
    ...proposedStressPatch(inputs, id),
  });
  return fieldValue(next, id) !== fieldValue(inputs, id);
}

export function enableFleetStress(
  inputs: FleetInputs,
  state: FleetStressState,
  id: FleetStressId,
): { inputs: FleetInputs; state: FleetStressState } {
  if (state[id] || !canEnableFleetStress(inputs, id)) {
    return { inputs, state };
  }
  const before = fieldValue(inputs, id);
  const nextInputs = sanitizeFleetInputs({
    ...inputs,
    ...proposedStressPatch(inputs, id),
  });
  return {
    inputs: nextInputs,
    state: {
      ...state,
      [id]: { before, applied: fieldValue(nextInputs, id) },
    },
  };
}

export function disableFleetStress(
  inputs: FleetInputs,
  state: FleetStressState,
  id: FleetStressId,
): { inputs: FleetInputs; state: FleetStressState } {
  const backup = state[id];
  const nextState = { ...state };
  delete nextState[id];
  if (!backup) {
    return { inputs, state: nextState };
  }
  const current = fieldValue(inputs, id);
  if (current !== backup.applied) {
    return { inputs, state: nextState };
  }
  const field = FLEET_STRESS_FIELDS[id];
  return {
    inputs: sanitizeFleetInputs({ ...inputs, [field]: backup.before }),
    state: nextState,
  };
}

export function reconcileFleetStressAfterEdit(
  previous: FleetInputs,
  next: FleetInputs,
  state: FleetStressState,
  stressChip?: FleetStressId,
): FleetStressState {
  const updated: FleetStressState = { ...state };
  for (const id of FLEET_STRESS_IDS) {
    if (!updated[id] || id === stressChip) {
      continue;
    }
    if (fieldValue(previous, id) !== fieldValue(next, id)) {
      delete updated[id];
    }
  }
  return updated;
}

export function applyManualFleetPatch(
  inputs: FleetInputs,
  state: FleetStressState,
  patch: Partial<FleetInputs>,
  stressChip?: FleetStressId,
): { inputs: FleetInputs; state: FleetStressState } {
  const next = sanitizeFleetInputs({ ...inputs, ...patch });
  return {
    inputs: next,
    state: reconcileFleetStressAfterEdit(inputs, next, state, stressChip),
  };
}
