import type { TriageItemId } from "@/lib/rate-audit/types";

export type WizardStep = 0 | 1 | 2 | 3 | 4;

export type StepSelectionMode = "single" | "multi" | "mixed" | "numeric";

export const AUTO_ADVANCE_DELAY_MS = 250;

export function hasCashOrCardsTriage(triage: readonly TriageItemId[]): boolean {
  return triage.includes("savings") || triage.includes("credit_cards");
}

export function hasBigLoansTriage(triage: readonly TriageItemId[]): boolean {
  return (
    triage.includes("mortgage") ||
    triage.includes("auto") ||
    triage.includes("heloc") ||
    triage.includes("student_loans")
  );
}

/**
 * Returns the ordered list of active quiz steps (excluding results step 4)
 * based on the user's triage selection.
 */
export function getActiveQuizSteps(
  triage: readonly TriageItemId[]
): WizardStep[] {
  const steps: WizardStep[] = [0];
  if (hasCashOrCardsTriage(triage)) {
    steps.push(1);
  }
  if (hasBigLoansTriage(triage)) {
    steps.push(2);
  }
  steps.push(3);
  return steps;
}

/**
 * Formats the small gold eyebrow step label, e.g. "Step 2 of 4".
 */
export function formatStepLabel(stepIndex: number, totalSteps: number): string {
  const safeTotal =
    Number.isFinite(totalSteps) && totalSteps >= 1 ? Math.floor(totalSteps) : 1;
  const safeIndex = Number.isFinite(stepIndex)
    ? Math.min(safeTotal, Math.max(1, Math.floor(stepIndex)))
    : 1;
  return `Step ${safeIndex} of ${safeTotal}`;
}

export function getStepLabelForWizardStep(
  step: WizardStep,
  triage: readonly TriageItemId[]
): string | undefined {
  if (step === 4) {
    return undefined;
  }
  const activeSteps = getActiveQuizSteps(triage);
  const idx = activeSteps.indexOf(step);
  if (idx === -1) {
    return undefined;
  }
  return formatStepLabel(idx + 1, activeSteps.length);
}

/**
 * Auto-advance only when the step is a single-choice quiz step and all visible
 * questions in that step have been completed. Multi-select (e.g. triage) and
 * numeric inputs never auto-advance.
 */
export function shouldAutoAdvanceStep(params: {
  step: WizardStep;
  selectionMode: StepSelectionMode;
  isComplete: boolean;
}): boolean {
  const { step, selectionMode, isComplete } = params;
  if (step === 0 || step === 4) {
    return false;
  }
  if (selectionMode !== "single") {
    return false;
  }
  return isComplete;
}
