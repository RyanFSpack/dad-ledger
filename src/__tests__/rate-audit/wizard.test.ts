import { describe, expect, it } from "vitest";
import {
  formatStepLabel,
  getActiveQuizSteps,
  getStepLabelForWizardStep,
  getUnansweredCount,
  shouldAutoAdvanceStep,
  toHouseholdAuditInput,
} from "@/lib/rate-audit/wizard";
import type { WizardDraftInput } from "@/lib/rate-audit/types";

describe("rate-audit wizard helpers", () => {
  describe("formatStepLabel", () => {
    it("formats Step N of M labels", () => {
      expect(formatStepLabel(1, 4)).toBe("Step 1 of 4");
      expect(formatStepLabel(2, 6)).toBe("Step 2 of 6");
      expect(formatStepLabel(3, 3)).toBe("Step 3 of 3");
    });

    it("clamps out-of-range indices safely", () => {
      expect(formatStepLabel(0, 4)).toBe("Step 1 of 4");
      expect(formatStepLabel(9, 4)).toBe("Step 4 of 4");
      expect(formatStepLabel(1, 0)).toBe("Step 1 of 1");
    });
  });

  describe("getActiveQuizSteps & getStepLabelForWizardStep", () => {
    it("includes only triage and monthly bills when triage is empty", () => {
      expect(getActiveQuizSteps([])).toEqual([0, 3]);
      expect(getStepLabelForWizardStep(0, [])).toBe("Step 1 of 2");
      expect(getStepLabelForWizardStep(3, [])).toBe("Step 2 of 2");
      expect(getStepLabelForWizardStep(4, [])).toBeUndefined();
    });

    it("includes cash & cards step when savings or credit cards selected", () => {
      expect(getActiveQuizSteps(["savings"])).toEqual([0, 1, 3]);
      expect(getStepLabelForWizardStep(1, ["savings"])).toBe("Step 2 of 3");
      expect(getStepLabelForWizardStep(3, ["savings"])).toBe("Step 3 of 3");
    });

    it("includes all 4 quiz steps when both cash/cards and big loans are selected", () => {
      const triage = ["savings", "mortgage"] as const;
      expect(getActiveQuizSteps(triage)).toEqual([0, 1, 2, 3]);
      expect(getStepLabelForWizardStep(0, triage)).toBe("Step 1 of 4");
      expect(getStepLabelForWizardStep(1, triage)).toBe("Step 2 of 4");
      expect(getStepLabelForWizardStep(2, triage)).toBe("Step 3 of 4");
      expect(getStepLabelForWizardStep(3, triage)).toBe("Step 4 of 4");
    });
  });

  describe("validation with no default answers", () => {
    it("counts unanswered required questions and rejects incomplete drafts", () => {
      const emptyDraft: WizardDraftInput = {
        triage: ["savings", "credit_cards"],
        savings: {},
        creditCards: {},
        insurance: {},
        wirelessInternet: {},
        subscriptions: {},
      };

      expect(getUnansweredCount(0, emptyDraft)).toBe(0);
      expect(getUnansweredCount(1, emptyDraft)).toBe(3); // savings.balance, savings.location, cc.balance
      expect(getUnansweredCount(3, emptyDraft)).toBe(6);
      expect(toHouseholdAuditInput(emptyDraft)).toBeNull();

      // Selecting non-zero credit card balance requires APR too
      const withCcBalance: WizardDraftInput = {
        ...emptyDraft,
        savings: { balanceBucket: "5k_15k", location: "big_bank" },
        creditCards: { balanceBucket: "3k_7k" },
      };
      expect(getUnansweredCount(1, withCcBalance)).toBe(1);

      // Selecting $0 credit card balance does not require APR
      const paidInFull: WizardDraftInput = {
        ...emptyDraft,
        savings: { balanceBucket: "5k_15k", location: "big_bank" },
        creditCards: { balanceBucket: "0" },
        insurance: { yearsSinceShopped: "1_2", monthlySpendBucket: "150_250" },
        wirelessInternet: {
          lines: "2",
          cellMonthlyBucket: "60_110",
          internetMonthlyBucket: "55_80",
        },
        subscriptions: { countBucket: "0_3" },
      };
      expect(getUnansweredCount(1, paidInFull)).toBe(0);
      expect(getUnansweredCount(3, paidInFull)).toBe(0);
      expect(toHouseholdAuditInput(paidInFull)).not.toBeNull();
    });
  });

  describe("shouldAutoAdvanceStep", () => {
    it("auto-advances single-choice quiz steps only when complete", () => {
      expect(
        shouldAutoAdvanceStep({
          step: 1,
          selectionMode: "single",
          isComplete: true,
        })
      ).toBe(true);
      expect(
        shouldAutoAdvanceStep({
          step: 2,
          selectionMode: "single",
          isComplete: true,
        })
      ).toBe(true);
      expect(
        shouldAutoAdvanceStep({
          step: 3,
          selectionMode: "single",
          isComplete: true,
        })
      ).toBe(true);
      expect(
        shouldAutoAdvanceStep({
          step: 1,
          selectionMode: "single",
          isComplete: false,
        })
      ).toBe(false);
    });

    it("never auto-advances multi-select, mixed, numeric, triage (step 0), or results (step 4)", () => {
      expect(
        shouldAutoAdvanceStep({
          step: 0,
          selectionMode: "single",
          isComplete: true,
        })
      ).toBe(false);
      expect(
        shouldAutoAdvanceStep({
          step: 4,
          selectionMode: "single",
          isComplete: true,
        })
      ).toBe(false);
      expect(
        shouldAutoAdvanceStep({
          step: 1,
          selectionMode: "multi",
          isComplete: true,
        })
      ).toBe(false);
      expect(
        shouldAutoAdvanceStep({
          step: 2,
          selectionMode: "mixed",
          isComplete: true,
        })
      ).toBe(false);
      expect(
        shouldAutoAdvanceStep({
          step: 3,
          selectionMode: "numeric",
          isComplete: true,
        })
      ).toBe(false);
    });
  });
});
