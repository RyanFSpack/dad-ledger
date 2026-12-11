import type { LeakModuleId } from "@/lib/rate-audit/types";

export interface ActionPlanTemplate {
  id: LeakModuleId;
  title: string;
  estimatedMinutes: number;
  whatToCheck: string[];
  callScript: string;
  whatGoodLooksLike: string;
}

const TODO_COPY = "TODO: Ryan to supply";

export const ACTION_PLANS: Record<LeakModuleId, ActionPlanTemplate> = {
  savings: {
    id: "savings",
    title: TODO_COPY,
    estimatedMinutes: 15,
    whatToCheck: [TODO_COPY],
    callScript: TODO_COPY,
    whatGoodLooksLike: TODO_COPY,
  },
  credit_cards: {
    id: "credit_cards",
    title: TODO_COPY,
    estimatedMinutes: 15,
    whatToCheck: [TODO_COPY],
    callScript: TODO_COPY,
    whatGoodLooksLike: TODO_COPY,
  },
  mortgage: {
    id: "mortgage",
    title: TODO_COPY,
    estimatedMinutes: 15,
    whatToCheck: [TODO_COPY],
    callScript: TODO_COPY,
    whatGoodLooksLike: TODO_COPY,
  },
  auto: {
    id: "auto",
    title: TODO_COPY,
    estimatedMinutes: 15,
    whatToCheck: [TODO_COPY],
    callScript: TODO_COPY,
    whatGoodLooksLike: TODO_COPY,
  },
  heloc: {
    id: "heloc",
    title: TODO_COPY,
    estimatedMinutes: 15,
    whatToCheck: [TODO_COPY],
    callScript: TODO_COPY,
    whatGoodLooksLike: TODO_COPY,
  },
  student_loans: {
    id: "student_loans",
    title: TODO_COPY,
    estimatedMinutes: 15,
    whatToCheck: [TODO_COPY],
    callScript: TODO_COPY,
    whatGoodLooksLike: TODO_COPY,
  },
  insurance: {
    id: "insurance",
    title: TODO_COPY,
    estimatedMinutes: 15,
    whatToCheck: [TODO_COPY],
    callScript: TODO_COPY,
    whatGoodLooksLike: TODO_COPY,
  },
  wireless_internet: {
    id: "wireless_internet",
    title: TODO_COPY,
    estimatedMinutes: 15,
    whatToCheck: [TODO_COPY],
    callScript: TODO_COPY,
    whatGoodLooksLike: TODO_COPY,
  },
  subscriptions: {
    id: "subscriptions",
    title: TODO_COPY,
    estimatedMinutes: 15,
    whatToCheck: [TODO_COPY],
    callScript: TODO_COPY,
    whatGoodLooksLike: TODO_COPY,
  },
};
