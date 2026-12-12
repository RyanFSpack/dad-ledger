import type {
  HouseholdAuditInput,
  TriageItemId,
  WizardDraftInput,
} from "@/lib/rate-audit/types";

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
 * Counts how many required questions on the given step are still unanswered.
 */
export function getUnansweredCount(
  step: WizardStep,
  input: WizardDraftInput
): number {
  const triage = input.triage;
  if (step === 1) {
    let missing = 0;
    if (triage.includes("savings")) {
      if (!input.savings?.balanceBucket) missing += 1;
      if (!input.savings?.location) missing += 1;
    }
    if (triage.includes("credit_cards")) {
      if (!input.creditCards?.balanceBucket) {
        missing += 1;
      } else if (
        input.creditCards.balanceBucket !== "0" &&
        !input.creditCards.aprBucket
      ) {
        missing += 1;
      }
    }
    return missing;
  }

  if (step === 2) {
    let missing = 0;
    if (triage.includes("mortgage")) {
      if (!input.mortgage?.balanceBucket) missing += 1;
      if (!input.mortgage?.rateBucket) missing += 1;
    }
    if (triage.includes("auto")) {
      if (!input.auto?.balanceBucket) missing += 1;
      if (!input.auto?.aprBucket) missing += 1;
    }
    if (triage.includes("heloc")) {
      if (!input.heloc?.balanceBucket) missing += 1;
      if (!input.heloc?.rateBucket) missing += 1;
    }
    if (triage.includes("student_loans")) {
      if (!input.studentLoans?.balanceBucket) missing += 1;
      if (!input.studentLoans?.loanType) missing += 1;
      if (!input.studentLoans?.aprBucket) missing += 1;
    }
    return missing;
  }

  if (step === 3) {
    let missing = 0;
    if (!input.insurance?.yearsSinceShopped) missing += 1;
    if (!input.insurance?.monthlySpendBucket) missing += 1;
    if (!input.wirelessInternet?.lines) missing += 1;
    if (!input.wirelessInternet?.cellMonthlyBucket) missing += 1;
    if (!input.wirelessInternet?.internetMonthlyBucket) missing += 1;
    if (!input.subscriptions?.countBucket) missing += 1;
    return missing;
  }

  return 0;
}

/**
 * Converts a completed WizardDraftInput into a validated HouseholdAuditInput,
 * or returns null if any required active step is incomplete.
 */
export function toHouseholdAuditInput(
  draft: WizardDraftInput
): HouseholdAuditInput | null {
  const activeSteps = getActiveQuizSteps(draft.triage);
  for (const step of activeSteps) {
    if (getUnansweredCount(step, draft) > 0) {
      return null;
    }
  }

  const triage = draft.triage;
  return {
    triage,
    savings:
      triage.includes("savings") &&
      draft.savings?.balanceBucket &&
      draft.savings?.location
        ? {
            balanceBucket: draft.savings.balanceBucket,
            location: draft.savings.location,
          }
        : undefined,
    creditCards:
      triage.includes("credit_cards") && draft.creditCards?.balanceBucket
        ? {
            balanceBucket: draft.creditCards.balanceBucket,
            aprBucket: draft.creditCards.aprBucket ?? "not_sure",
          }
        : undefined,
    mortgage:
      triage.includes("mortgage") &&
      draft.mortgage?.balanceBucket &&
      draft.mortgage?.rateBucket
        ? {
            balanceBucket: draft.mortgage.balanceBucket,
            rateBucket: draft.mortgage.rateBucket,
          }
        : undefined,
    auto:
      triage.includes("auto") &&
      draft.auto?.balanceBucket &&
      draft.auto?.aprBucket
        ? {
            balanceBucket: draft.auto.balanceBucket,
            aprBucket: draft.auto.aprBucket,
          }
        : undefined,
    heloc:
      triage.includes("heloc") &&
      draft.heloc?.balanceBucket &&
      draft.heloc?.rateBucket
        ? {
            balanceBucket: draft.heloc.balanceBucket,
            rateBucket: draft.heloc.rateBucket,
          }
        : undefined,
    studentLoans:
      triage.includes("student_loans") &&
      draft.studentLoans?.balanceBucket &&
      draft.studentLoans?.loanType &&
      draft.studentLoans?.aprBucket
        ? {
            balanceBucket: draft.studentLoans.balanceBucket,
            loanType: draft.studentLoans.loanType,
            aprBucket: draft.studentLoans.aprBucket,
          }
        : undefined,
    insurance: {
      yearsSinceShopped: draft.insurance!.yearsSinceShopped!,
      monthlySpendBucket: draft.insurance!.monthlySpendBucket!,
    },
    wirelessInternet: {
      lines: draft.wirelessInternet!.lines!,
      cellMonthlyBucket: draft.wirelessInternet!.cellMonthlyBucket!,
      internetMonthlyBucket: draft.wirelessInternet!.internetMonthlyBucket!,
    },
    subscriptions: {
      countBucket: draft.subscriptions!.countBucket!,
    },
  };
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
