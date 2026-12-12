"use client";

import { useEffect, useMemo, useReducer, useRef } from "react";
import { PrintPlanView } from "@/components/rate-audit/PrintPlanView";
import { ResultsDashboard } from "@/components/rate-audit/ResultsDashboard";
import { StepBigLoans } from "@/components/rate-audit/StepBigLoans";
import { StepCashAndCards } from "@/components/rate-audit/StepCashAndCards";
import { StepMonthlyBills } from "@/components/rate-audit/StepMonthlyBills";
import { StepTriage } from "@/components/rate-audit/StepTriage";
import { StickyProgressHeader } from "@/components/rate-audit/StickyProgressHeader";
import { rankHouseholdAudit } from "@/lib/rate-audit/ranker";
import {
  eraseAuditState,
  loadAuditState,
  saveAuditState,
} from "@/lib/rate-audit/storage";
import { useReducedMotion } from "@/lib/rate-audit/useReducedMotion";
import {
  getStepLabelForWizardStep,
  hasBigLoansTriage,
  hasCashOrCardsTriage,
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
} from "@/lib/rate-audit/types";

interface WizardState {
  step: WizardStep;
  saveEnabled: boolean;
  input: HouseholdAuditInput;
}

const DEFAULT_SAVINGS: SavingsInput = {
  balanceBucket: "5k_15k",
  location: "big_bank",
};

const DEFAULT_CREDIT_CARDS: CreditCardInput = {
  balanceBucket: "0",
  aprBucket: "not_sure",
};

const DEFAULT_MORTGAGE: MortgageInput = {
  balanceBucket: "300k_500k",
  rateBucket: "4_5_5_9",
};

const DEFAULT_AUTO: AutoLoanInput = {
  balanceBucket: "10k_20k",
  aprBucket: "5_7_5",
};

const DEFAULT_HELOC: HelocInput = {
  balanceBucket: "15k_35k",
  rateBucket: "8_9_5",
};

const DEFAULT_STUDENT_LOANS: StudentLoanInput = {
  balanceBucket: "15k_35k",
  loanType: "federal",
  aprBucket: "5_7",
};

const INITIAL_INPUT: HouseholdAuditInput = {
  triage: [],
  savings: DEFAULT_SAVINGS,
  creditCards: DEFAULT_CREDIT_CARDS,
  mortgage: DEFAULT_MORTGAGE,
  auto: DEFAULT_AUTO,
  heloc: DEFAULT_HELOC,
  studentLoans: DEFAULT_STUDENT_LOANS,
  insurance: {
    yearsSinceShopped: "1_2",
    monthlySpendBucket: "150_250",
  },
  wirelessInternet: {
    lines: "2",
    cellMonthlyBucket: "110_160",
    internetMonthlyBucket: "55_80",
  },
  subscriptions: {
    countBucket: "4_7",
  },
};

const INITIAL_STATE: WizardState = {
  step: 0,
  saveEnabled: false,
  input: INITIAL_INPUT,
};

type WizardAction =
  | { type: "SET_STEP"; step: WizardStep }
  | { type: "SET_TRIAGE"; triage: TriageItemId[] }
  | { type: "SET_SAVINGS"; savings: SavingsInput }
  | { type: "SET_CREDIT_CARDS"; creditCards: CreditCardInput }
  | { type: "SET_MORTGAGE"; mortgage: MortgageInput }
  | { type: "SET_AUTO"; auto: AutoLoanInput }
  | { type: "SET_HELOC"; heloc: HelocInput }
  | { type: "SET_STUDENT_LOANS"; studentLoans: StudentLoanInput }
  | { type: "SET_INSURANCE"; insurance: InsuranceInput }
  | { type: "SET_WIRELESS_INTERNET"; wirelessInternet: WirelessInternetInput }
  | { type: "SET_SUBSCRIPTIONS"; subscriptions: SubscriptionsInput }
  | { type: "SET_SAVE_ENABLED"; enabled: boolean }
  | { type: "HYDRATE"; input: HouseholdAuditInput }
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
      return { ...state, saveEnabled: true, input: action.input };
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

  useEffect(() => {
    const stored = loadAuditState();
    if (stored?.input) {
      dispatch({ type: "HYDRATE", input: stored.input });
    }
  }, []);

  useEffect(() => {
    if (state.saveEnabled) {
      saveAuditState(state.input);
    }
  }, [state.saveEnabled, state.input]);

  useEffect(() => {
    if (prevStepRef.current === state.step) {
      return;
    }
    prevStepRef.current = state.step;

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
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [state.step, reducedMotion]);

  const triage = state.input.triage;
  const hasCashOrCards = hasCashOrCardsTriage(triage);
  const hasBigLoans = hasBigLoansTriage(triage);
  const stepLabel = getStepLabelForWizardStep(state.step, triage);

  const effectiveInput = useMemo<HouseholdAuditInput>(
    () => ({
      ...state.input,
      savings: triage.includes("savings") ? state.input.savings : undefined,
      creditCards: triage.includes("credit_cards")
        ? state.input.creditCards
        : undefined,
      mortgage: triage.includes("mortgage") ? state.input.mortgage : undefined,
      auto: triage.includes("auto") ? state.input.auto : undefined,
      heloc: triage.includes("heloc") ? state.input.heloc : undefined,
      studentLoans: triage.includes("student_loans")
        ? state.input.studentLoans
        : undefined,
    }),
    [state.input, triage]
  );

  const progressiveInput = useMemo<HouseholdAuditInput>(() => {
    if (state.step <= 1) {
      return {
        ...effectiveInput,
        mortgage: undefined,
        auto: undefined,
        heloc: undefined,
        studentLoans: undefined,
        insurance: { yearsSinceShopped: "under_1", monthlySpendBucket: "under_150" },
        wirelessInternet: {
          lines: "1",
          cellMonthlyBucket: "under_60",
          internetMonthlyBucket: "under_55",
        },
        subscriptions: { countBucket: "0_3" },
      };
    }
    if (state.step === 2) {
      return {
        ...effectiveInput,
        insurance: { yearsSinceShopped: "under_1", monthlySpendBucket: "under_150" },
        wirelessInternet: {
          lines: "1",
          cellMonthlyBucket: "under_60",
          internetMonthlyBucket: "under_55",
        },
        subscriptions: { countBucket: "0_3" },
      };
    }
    if (state.step === 3) {
      return {
        ...effectiveInput,
        insurance: { yearsSinceShopped: "under_1", monthlySpendBucket: "under_150" },
        wirelessInternet: {
          lines: "1",
          cellMonthlyBucket: "under_60",
          internetMonthlyBucket: "under_55",
        },
        subscriptions: { countBucket: "0_3" },
      };
    }
    return effectiveInput;
  }, [effectiveInput, state.step]);

  const progressiveSummary = useMemo(
    () => rankHouseholdAudit(progressiveInput),
    [progressiveInput]
  );

  const fullSummary = useMemo(
    () => rankHouseholdAudit(effectiveInput),
    [effectiveInput]
  );

  const handleErase = () => {
    eraseAuditState();
    dispatch({ type: "RESET" });
  };

  const handleToggleSave = (enabled: boolean) => {
    dispatch({ type: "SET_SAVE_ENABLED", enabled });
    if (!enabled) {
      eraseAuditState();
    } else {
      saveAuditState(state.input);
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

  return (
    <>
      {state.step > 0 && (
        <StickyProgressHeader
          headerRef={headerRef}
          currentStep={state.step}
          totalSteps={4}
          stepTitle={STEP_TITLES[state.step]}
          showLeakPill={state.step >= 2 && state.step <= 3}
          estimatedRange={progressiveSummary.headlineRange}
          onEraseData={handleErase}
        />
      )}

      <main ref={mainRef} className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
        <div
          key={state.step}
          className={reducedMotion || state.step === 4 ? undefined : "step-enter"}
        >
          {state.step === 0 && (
            <StepTriage
              stepLabel={stepLabel}
              selected={state.input.triage}
              onChange={(triage) => dispatch({ type: "SET_TRIAGE", triage })}
              onStart={() => goNextFrom(0)}
              onEraseData={handleErase}
            />
          )}

          {state.step === 1 && (
            <StepCashAndCards
              stepLabel={stepLabel}
              showSavings={triage.includes("savings")}
              showCreditCards={triage.includes("credit_cards")}
              savings={state.input.savings ?? DEFAULT_SAVINGS}
              creditCards={state.input.creditCards ?? DEFAULT_CREDIT_CARDS}
              onChangeSavings={(savings) =>
                dispatch({ type: "SET_SAVINGS", savings })
              }
              onChangeCreditCards={(creditCards) =>
                dispatch({ type: "SET_CREDIT_CARDS", creditCards })
              }
              onBack={() => goBackFrom(1)}
              onNext={() => goNextFrom(1)}
            />
          )}

          {state.step === 2 && (
            <StepBigLoans
              stepLabel={stepLabel}
              showMortgage={triage.includes("mortgage")}
              showAuto={triage.includes("auto")}
              showHeloc={triage.includes("heloc")}
              showStudentLoans={triage.includes("student_loans")}
              mortgage={state.input.mortgage ?? DEFAULT_MORTGAGE}
              auto={state.input.auto ?? DEFAULT_AUTO}
              heloc={state.input.heloc ?? DEFAULT_HELOC}
              studentLoans={state.input.studentLoans ?? DEFAULT_STUDENT_LOANS}
              onChangeMortgage={(mortgage) =>
                dispatch({ type: "SET_MORTGAGE", mortgage })
              }
              onChangeAuto={(auto) => dispatch({ type: "SET_AUTO", auto })}
              onChangeHeloc={(heloc) => dispatch({ type: "SET_HELOC", heloc })}
              onChangeStudentLoans={(studentLoans) =>
                dispatch({ type: "SET_STUDENT_LOANS", studentLoans })
              }
              onBack={() => goBackFrom(2)}
              onNext={() => goNextFrom(2)}
            />
          )}

          {state.step === 3 && (
            <StepMonthlyBills
              stepLabel={stepLabel}
              insurance={state.input.insurance}
              wirelessInternet={state.input.wirelessInternet}
              subscriptions={state.input.subscriptions}
              onChangeInsurance={(insurance) =>
                dispatch({ type: "SET_INSURANCE", insurance })
              }
              onChangeWirelessInternet={(wirelessInternet) =>
                dispatch({ type: "SET_WIRELESS_INTERNET", wirelessInternet })
              }
              onChangeSubscriptions={(subscriptions) =>
                dispatch({ type: "SET_SUBSCRIPTIONS", subscriptions })
              }
              onBack={() => goBackFrom(3)}
              onNext={() => goNextFrom(3)}
            />
          )}

          {state.step === 4 && (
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
          )}
        </div>
      </main>
    </>
  );
}
