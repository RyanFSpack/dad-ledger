"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { PrintPlanView } from "@/components/rate-audit/PrintPlanView";
import { RateAuditEmailGate } from "@/components/rate-audit/RateAuditEmailGate";
import { ResultsDashboard } from "@/components/rate-audit/ResultsDashboard";
import { StepBigLoans } from "@/components/rate-audit/StepBigLoans";
import { StepCashAndCards } from "@/components/rate-audit/StepCashAndCards";
import { StepMonthlyBills } from "@/components/rate-audit/StepMonthlyBills";
import { StepTriage } from "@/components/rate-audit/StepTriage";
import { StickyProgressHeader } from "@/components/rate-audit/StickyProgressHeader";
import { rankHouseholdAudit } from "@/lib/rate-audit/ranker";
import {
  clearUnlockedFlag,
  eraseAuditState,
  loadAuditState,
  loadUnlockedFlag,
  saveAuditState,
  saveUnlockedFlag,
} from "@/lib/rate-audit/storage";
import { useReducedMotion } from "@/lib/rate-audit/useReducedMotion";
import {
  AUTO_ADVANCE_DELAY_MS,
  getActiveQuizSteps,
  getStepLabelForWizardStep,
  getUnansweredCount,
  hasBigLoansTriage,
  hasCashOrCardsTriage,
  shouldAutoAdvanceStep,
  toHouseholdAuditInput,
  type WizardStep,
} from "@/lib/rate-audit/wizard";
import type {
  AutoLoanInput,
  CreditCardInput,
  HelocInput,
  HouseholdAuditInput,
  InsuranceInput,
  MortgageInput,
  SavingsInput,
  StudentLoanInput,
  SubscriptionsInput,
  TriageItemId,
  WirelessInternetInput,
  WizardDraftInput,
} from "@/lib/rate-audit/types";

interface WizardState {
  step: WizardStep;
  saveEnabled: boolean;
  unlocked: boolean;
  input: WizardDraftInput;
}

const INITIAL_INPUT: WizardDraftInput = {
  triage: [],
  savings: {},
  creditCards: {},
  mortgage: {},
  auto: {},
  heloc: {},
  studentLoans: {},
  insurance: {},
  wirelessInternet: {},
  subscriptions: {},
};

const INITIAL_STATE: WizardState = {
  step: 0,
  saveEnabled: false,
  unlocked: false,
  input: INITIAL_INPUT,
};

type WizardAction =
  | { type: "SET_STEP"; step: WizardStep }
  | { type: "SET_TRIAGE"; triage: TriageItemId[] }
  | { type: "SET_SAVINGS"; savings: Partial<SavingsInput> }
  | { type: "SET_CREDIT_CARDS"; creditCards: Partial<CreditCardInput> }
  | { type: "SET_MORTGAGE"; mortgage: Partial<MortgageInput> }
  | { type: "SET_AUTO"; auto: Partial<AutoLoanInput> }
  | { type: "SET_HELOC"; heloc: Partial<HelocInput> }
  | { type: "SET_STUDENT_LOANS"; studentLoans: Partial<StudentLoanInput> }
  | { type: "SET_INSURANCE"; insurance: Partial<InsuranceInput> }
  | {
      type: "SET_WIRELESS_INTERNET";
      wirelessInternet: Partial<WirelessInternetInput>;
    }
  | { type: "SET_SUBSCRIPTIONS"; subscriptions: Partial<SubscriptionsInput> }
  | { type: "SET_SAVE_ENABLED"; enabled: boolean }
  | { type: "HYDRATE"; input?: HouseholdAuditInput; unlocked: boolean }
  | { type: "UNLOCK" }
  | { type: "RESET" };

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "SET_STEP":
      return { ...state, step: action.step };
    case "SET_TRIAGE":
      return { ...state, input: { ...state.input, triage: action.triage } };
    case "SET_SAVINGS":
      return { ...state, input: { ...state.input, savings: action.savings } };
    case "SET_CREDIT_CARDS":
      return {
        ...state,
        input: { ...state.input, creditCards: action.creditCards },
      };
    case "SET_MORTGAGE":
      return { ...state, input: { ...state.input, mortgage: action.mortgage } };
    case "SET_AUTO":
      return { ...state, input: { ...state.input, auto: action.auto } };
    case "SET_HELOC":
      return { ...state, input: { ...state.input, heloc: action.heloc } };
    case "SET_STUDENT_LOANS":
      return {
        ...state,
        input: { ...state.input, studentLoans: action.studentLoans },
      };
    case "SET_INSURANCE":
      return {
        ...state,
        input: { ...state.input, insurance: action.insurance },
      };
    case "SET_WIRELESS_INTERNET":
      return {
        ...state,
        input: { ...state.input, wirelessInternet: action.wirelessInternet },
      };
    case "SET_SUBSCRIPTIONS":
      return {
        ...state,
        input: { ...state.input, subscriptions: action.subscriptions },
      };
    case "SET_SAVE_ENABLED":
      return { ...state, saveEnabled: action.enabled };
    case "HYDRATE":
      return {
        ...state,
        saveEnabled: action.input ? true : state.saveEnabled,
        unlocked: action.unlocked,
        input: action.input ?? state.input,
      };
    case "UNLOCK":
      return { ...state, unlocked: true };
    case "RESET":
      return INITIAL_STATE;
  }
}

const STEP_TITLES: Record<WizardStep, string> = {
  0: "Welcome & Triage",
  1: "Cash & Credit Cards",
  2: "Big Loans",
  3: "Monthly Bills & Loyalty Tax",
  4: "Your Bank of Dad Plan",
};

export function AuditWizard() {
  const [state, dispatch] = useReducer(wizardReducer, INITIAL_STATE);
  const reducedMotion = useReducedMotion();
  const headerRef = useRef<HTMLElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const prevStepRef = useRef<WizardStep>(state.step);
  const prevUnlockedRef = useRef<boolean>(state.unlocked);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const touchedQuestionsRef = useRef<Set<string>>(new Set());
  const isAdvancingRef = useRef(false);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearAutoAdvance();
    };
  }, [clearAutoAdvance]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      if (window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    }
    const stored = loadAuditState();
    const unlocked = loadUnlockedFlag();
    if (stored?.input || unlocked) {
      dispatch({ type: "HYDRATE", input: stored?.input, unlocked });
    }
  }, []);

  const triage = state.input.triage;
  const hasCashOrCards = hasCashOrCardsTriage(triage);
  const hasBigLoans = hasBigLoansTriage(triage);
  const activeSteps = useMemo(() => getActiveQuizSteps(triage), [triage]);
  const activeStepIndex = activeSteps.indexOf(state.step);
  const headerStepNumber =
    state.step === 4
      ? activeSteps.length
      : activeStepIndex >= 0
        ? activeStepIndex + 1
        : 1;
  const stepLabel = getStepLabelForWizardStep(state.step, triage);
  const unansweredCount = useMemo(
    () => getUnansweredCount(state.step, state.input),
    [state.step, state.input]
  );
  const isContinueDisabled =
    state.step > 0 && state.step < 4 && unansweredCount > 0;

  const completeInput = useMemo(
    () => toHouseholdAuditInput(state.input),
    [state.input]
  );

  useEffect(() => {
    if (state.saveEnabled && completeInput) {
      saveAuditState(completeInput);
    }
  }, [state.saveEnabled, completeInput]);

  useEffect(() => {
    const stepChanged = prevStepRef.current !== state.step;
    const unlockedOnResults =
      !prevUnlockedRef.current && state.unlocked && state.step === 4;
    prevStepRef.current = state.step;
    prevUnlockedRef.current = state.unlocked;

    if (!stepChanged && !unlockedOnResults) {
      return;
    }

    if (stepChanged) {
      clearAutoAdvance();
      touchedQuestionsRef.current = new Set();
      isAdvancingRef.current = false;
    }

    const rafId = window.requestAnimationFrame(() => {
      const mainEl = mainRef.current;
      if (!mainEl) {
        return;
      }
      const headerHeight =
        headerRef.current?.getBoundingClientRect().height ?? 0;
      const targetTop = Math.max(
        0,
        mainEl.getBoundingClientRect().top + window.scrollY - headerHeight - 8
      );
      window.scrollTo({
        top: targetTop,
        behavior: reducedMotion ? "auto" : "smooth",
      });

      const heading = mainEl.querySelector("h1");
      if (heading instanceof HTMLElement) {
        if (!heading.hasAttribute("tabindex")) {
          heading.setAttribute("tabindex", "-1");
        }
        heading.focus({ preventScroll: true });
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [state.step, state.unlocked, reducedMotion, clearAutoAdvance]);

  const progressiveInput = useMemo<HouseholdAuditInput>(() => {
    const sav = state.input.savings;
    const cc = state.input.creditCards;
    const mort = state.input.mortgage;
    const auto = state.input.auto;
    const heloc = state.input.heloc;
    const student = state.input.studentLoans;

    return {
      triage,
      savings:
        triage.includes("savings") && sav?.balanceBucket && sav?.location
          ? { balanceBucket: sav.balanceBucket, location: sav.location }
          : undefined,
      creditCards:
        triage.includes("credit_cards") && cc?.balanceBucket
          ? {
              balanceBucket: cc.balanceBucket,
              aprBucket: cc.aprBucket ?? "not_sure",
            }
          : undefined,
      mortgage:
        state.step >= 2 &&
        triage.includes("mortgage") &&
        mort?.balanceBucket &&
        mort?.rateBucket
          ? { balanceBucket: mort.balanceBucket, rateBucket: mort.rateBucket }
          : undefined,
      auto:
        state.step >= 2 &&
        triage.includes("auto") &&
        auto?.balanceBucket &&
        auto?.aprBucket
          ? { balanceBucket: auto.balanceBucket, aprBucket: auto.aprBucket }
          : undefined,
      heloc:
        state.step >= 2 &&
        triage.includes("heloc") &&
        heloc?.balanceBucket &&
        heloc?.rateBucket
          ? { balanceBucket: heloc.balanceBucket, rateBucket: heloc.rateBucket }
          : undefined,
      studentLoans:
        state.step >= 2 &&
        triage.includes("student_loans") &&
        student?.balanceBucket &&
        student?.loanType &&
        student?.aprBucket
          ? {
              balanceBucket: student.balanceBucket,
              loanType: student.loanType,
              aprBucket: student.aprBucket,
            }
          : undefined,
      insurance: { yearsSinceShopped: "under_1", monthlySpendBucket: "under_150" },
      wirelessInternet: {
        lines: "1",
        cellMonthlyBucket: "under_60",
        internetMonthlyBucket: "under_55",
      },
      subscriptions: { countBucket: "0_3" },
    };
  }, [state.input, state.step, triage]);

  const showResults = state.step === 4 && state.unlocked;
  const showStickyLeakPill =
    state.unlocked && state.step >= 2 && state.step <= 3;

  const progressiveSummary = useMemo(
    () => (showStickyLeakPill ? rankHouseholdAudit(progressiveInput) : null),
    [progressiveInput, showStickyLeakPill]
  );

  const fullSummary = useMemo(
    () => (showResults && completeInput ? rankHouseholdAudit(completeInput) : null),
    [completeInput, showResults]
  );

  const handleUnlock = useCallback(() => {
    saveUnlockedFlag();
    dispatch({ type: "UNLOCK" });
  }, []);

  const handleErase = () => {
    eraseAuditState();
    clearUnlockedFlag();
    dispatch({ type: "RESET" });
  };

  const handleToggleSave = (enabled: boolean) => {
    dispatch({ type: "SET_SAVE_ENABLED", enabled });
    if (!enabled) {
      eraseAuditState();
    } else if (completeInput) {
      saveAuditState(completeInput);
    }
  };

  const goNextFrom = (from: WizardStep) => {
    if (from === 0) {
      if (hasCashOrCards) {
        dispatch({ type: "SET_STEP", step: 1 });
      } else if (hasBigLoans) {
        dispatch({ type: "SET_STEP", step: 2 });
      } else {
        dispatch({ type: "SET_STEP", step: 3 });
      }
      return;
    }
    if (from === 1) {
      dispatch({ type: "SET_STEP", step: hasBigLoans ? 2 : 3 });
      return;
    }
    if (from === 2) {
      dispatch({ type: "SET_STEP", step: 3 });
      return;
    }
    if (from === 3) {
      dispatch({ type: "SET_STEP", step: 4 });
    }
  };

  const goBackFrom = (from: WizardStep) => {
    if (from === 1) {
      dispatch({ type: "SET_STEP", step: 0 });
      return;
    }
    if (from === 2) {
      dispatch({ type: "SET_STEP", step: hasCashOrCards ? 1 : 0 });
      return;
    }
    if (from === 3) {
      if (hasBigLoans) {
        dispatch({ type: "SET_STEP", step: 2 });
      } else if (hasCashOrCards) {
        dispatch({ type: "SET_STEP", step: 1 });
      } else {
        dispatch({ type: "SET_STEP", step: 0 });
      }
    }
  };

  const requiredQuestionKeys = useMemo<string[]>(() => {
    if (state.step === 1) {
      const keys: string[] = [];
      if (triage.includes("savings")) {
        keys.push("savings.balance", "savings.location");
      }
      if (triage.includes("credit_cards")) {
        keys.push("cc.balance");
        const ccBal = state.input.creditCards?.balanceBucket;
        if (ccBal && ccBal !== "0") {
          keys.push("cc.apr");
        }
      }
      return keys;
    }
    if (state.step === 2) {
      const keys: string[] = [];
      if (triage.includes("mortgage")) {
        keys.push("mortgage.balance", "mortgage.rate");
      }
      if (triage.includes("auto")) {
        keys.push("auto.balance", "auto.apr");
      }
      if (triage.includes("heloc")) {
        keys.push("heloc.balance", "heloc.rate");
      }
      if (triage.includes("student_loans")) {
        keys.push("student.balance", "student.type", "student.apr");
      }
      return keys;
    }
    if (state.step === 3) {
      return [
        "insurance.shopped",
        "insurance.spend",
        "wireless.lines",
        "wireless.cell",
        "wireless.internet",
        "subscriptions.count",
      ];
    }
    return [];
  }, [state.step, triage, state.input.creditCards?.balanceBucket]);

  const handleManualNext = () => {
    if (isContinueDisabled) {
      return;
    }
    clearAutoAdvance();
    if (isAdvancingRef.current) {
      return;
    }
    isAdvancingRef.current = true;
    goNextFrom(state.step);
  };

  const handleManualBack = () => {
    clearAutoAdvance();
    if (isAdvancingRef.current) {
      return;
    }
    isAdvancingRef.current = true;
    goBackFrom(state.step);
  };

  const handleQuestionSelect = (questionKey: string) => {
    clearAutoAdvance();
    touchedQuestionsRef.current.add(questionKey);

    const isComplete =
      requiredQuestionKeys.length > 0 &&
      requiredQuestionKeys.every((key) => touchedQuestionsRef.current.has(key));

    if (
      !shouldAutoAdvanceStep({
        step: state.step,
        selectionMode: "single",
        isComplete,
      }) ||
      isAdvancingRef.current
    ) {
      return;
    }

    const fromStep = state.step;
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      autoAdvanceTimerRef.current = null;
      if (isAdvancingRef.current) {
        return;
      }
      isAdvancingRef.current = true;
      goNextFrom(fromStep);
    }, AUTO_ADVANCE_DELAY_MS);
  };

  return (
    <>
      {state.step > 0 && (
        <StickyProgressHeader
          headerRef={headerRef}
          currentStep={headerStepNumber}
          totalSteps={activeSteps.length}
          stepTitle={STEP_TITLES[state.step]}
          isComplete={state.step === 4}
          showLeakPill={showStickyLeakPill}
          estimatedRange={
            progressiveSummary?.headlineRange ?? { low: 0, high: 0 }
          }
          onEraseData={handleErase}
        />
      )}

      <main
        ref={mainRef}
        className={`mx-auto max-w-2xl px-4 pt-6 sm:pt-10 ${
          state.step < 4 ? "wizard-main-pad" : "pb-6 sm:pb-10"
        }`}
      >
        <div
          key={state.step}
          className={reducedMotion || state.step === 4 ? undefined : "step-enter"}
        >
          {state.step === 0 && (
            <StepTriage
              stepLabel={stepLabel}
              selected={state.input.triage}
              onChange={(nextTriage) =>
                dispatch({ type: "SET_TRIAGE", triage: nextTriage })
              }
              onEraseData={handleErase}
            />
          )}

          {state.step === 1 && (
            <StepCashAndCards
              stepLabel={stepLabel}
              showSavings={triage.includes("savings")}
              showCreditCards={triage.includes("credit_cards")}
              savings={state.input.savings ?? {}}
              creditCards={state.input.creditCards ?? {}}
              onChangeSavings={(savings) =>
                dispatch({ type: "SET_SAVINGS", savings })
              }
              onChangeCreditCards={(creditCards) =>
                dispatch({ type: "SET_CREDIT_CARDS", creditCards })
              }
              onQuestionSelect={handleQuestionSelect}
            />
          )}

          {state.step === 2 && (
            <StepBigLoans
              stepLabel={stepLabel}
              showMortgage={triage.includes("mortgage")}
              showAuto={triage.includes("auto")}
              showHeloc={triage.includes("heloc")}
              showStudentLoans={triage.includes("student_loans")}
              mortgage={state.input.mortgage ?? {}}
              auto={state.input.auto ?? {}}
              heloc={state.input.heloc ?? {}}
              studentLoans={state.input.studentLoans ?? {}}
              onChangeMortgage={(mortgage) =>
                dispatch({ type: "SET_MORTGAGE", mortgage })
              }
              onChangeAuto={(auto) => dispatch({ type: "SET_AUTO", auto })}
              onChangeHeloc={(heloc) => dispatch({ type: "SET_HELOC", heloc })}
              onChangeStudentLoans={(studentLoans) =>
                dispatch({ type: "SET_STUDENT_LOANS", studentLoans })
              }
              onQuestionSelect={handleQuestionSelect}
            />
          )}

          {state.step === 3 && (
            <StepMonthlyBills
              stepLabel={stepLabel}
              insurance={state.input.insurance ?? {}}
              wirelessInternet={state.input.wirelessInternet ?? {}}
              subscriptions={state.input.subscriptions ?? {}}
              onChangeInsurance={(insurance) =>
                dispatch({ type: "SET_INSURANCE", insurance })
              }
              onChangeWirelessInternet={(wirelessInternet) =>
                dispatch({ type: "SET_WIRELESS_INTERNET", wirelessInternet })
              }
              onChangeSubscriptions={(subscriptions) =>
                dispatch({ type: "SET_SUBSCRIPTIONS", subscriptions })
              }
              onQuestionSelect={handleQuestionSelect}
            />
          )}

          {state.step === 4 &&
            (state.unlocked && fullSummary ? (
              <>
                <ResultsDashboard
                  summary={fullSummary}
                  saveEnabled={state.saveEnabled}
                  onToggleSave={handleToggleSave}
                  onEditAnswers={() => dispatch({ type: "SET_STEP", step: 0 })}
                  onEraseAnswers={handleErase}
                />
                <PrintPlanView summary={fullSummary} />
              </>
            ) : (
              <RateAuditEmailGate
                onUnlock={handleUnlock}
                reducedMotion={reducedMotion}
              />
            ))}
        </div>
      </main>

      {state.step < 4 && (
        <div className="wizard-action-bar fixed inset-x-0 bottom-0 z-40 border-t border-[#333333] bg-[#1c1c1c]/95 pt-2 backdrop-blur print:hidden">
          <div className="mx-auto max-w-2xl px-4">
            {isContinueDisabled && (
              <p
                aria-live="polite"
                className="mb-1.5 text-center text-xs font-medium text-[#d4d4d4]"
              >
                Answer {unansweredCount} more
              </p>
            )}
            <div className="flex gap-3">
              {state.step > 0 && (
                <button
                  type="button"
                  onClick={handleManualBack}
                  className="min-h-[48px] min-w-[48px] flex-1 cursor-pointer rounded-lg border border-[#333333] bg-[#262626] px-4 py-2.5 text-sm font-semibold text-[#f5f5f5] hover:border-[#c8a656] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656]"
                >
                  Back
                </button>
              )}
              <button
                type="button"
                disabled={isContinueDisabled}
                onClick={handleManualNext}
                className={`min-h-[48px] min-w-[48px] cursor-pointer rounded-lg bg-[#c8a656] px-5 py-2.5 text-sm font-bold text-[#1c1c1c] transition-colors hover:bg-[#d6b66b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656] disabled:cursor-not-allowed disabled:opacity-45 ${
                  state.step > 0 ? "flex-[2]" : "w-full"
                }`}
              >
                {state.step === 0
                  ? "Start My 3-Min Check →"
                  : state.step === 3
                    ? "See Your Bank of Dad Plan →"
                    : "Continue →"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
