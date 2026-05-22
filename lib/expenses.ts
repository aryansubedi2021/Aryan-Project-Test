import type { Candidate } from "@prisma/client";

export const COMPLETED_STATUS_FEE = 500;

type ExpenseCandidate = Pick<Candidate, "aryanStatus" | "attestationStatus">;

export function getAutoExpenseTotal(candidate: ExpenseCandidate): number {
  let total = 0;
  if (candidate.aryanStatus === "COMPLETED") total += COMPLETED_STATUS_FEE;
  if (candidate.attestationStatus === "COMPLETED") total += COMPLETED_STATUS_FEE;
  return total;
}

export function getCandidateExpenseTotal(candidate: ExpenseCandidate): number {
  return getAutoExpenseTotal(candidate);
}

export function getGlobalExpenseTotals(
  candidates: Array<ExpenseCandidate & { id: string }>
): { totalExpenses: number; perCandidate: Map<string, number> } {
  const perCandidate = new Map<string, number>();
  let totalExpenses = 0;
  for (const c of candidates) {
    const total = getCandidateExpenseTotal(c);
    perCandidate.set(c.id, total);
    totalExpenses += total;
  }
  return { totalExpenses, perCandidate };
}

export function sumExpenseTotals(
  candidates: ExpenseCandidate[]
): number {
  let total = 0;
  for (const c of candidates) {
    total += getCandidateExpenseTotal(c);
  }
  return total;
}
