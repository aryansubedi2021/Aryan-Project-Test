import type { Candidate, Expense } from "@prisma/client";
import { getExpenseFees } from "@/lib/settings";

export type CandidateWithExpenses = Candidate & { expenses: Expense[] };

export async function getAutoExpenseTotal(
  candidate: Pick<Candidate, "aryanStatus" | "attestationStatus">
): Promise<number> {
  const { aryanFee, attestationFee } = await getExpenseFees();
  let total = 0;
  if (candidate.aryanStatus === "COMPLETED") total += aryanFee;
  if (candidate.attestationStatus === "COMPLETED") total += attestationFee;
  return total;
}

export function getManualExpenseTotal(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + Number(e.total), 0);
}

export async function getCandidateExpenseTotal(
  candidate: CandidateWithExpenses
): Promise<number> {
  const auto = await getAutoExpenseTotal(candidate);
  const manual = getManualExpenseTotal(candidate.expenses);
  return auto + manual;
}

export async function getGlobalExpenseTotals(
  candidates: CandidateWithExpenses[]
): Promise<{ totalExpenses: number; perCandidate: Map<string, number> }> {
  const perCandidate = new Map<string, number>();
  let totalExpenses = 0;
  for (const c of candidates) {
    const total = await getCandidateExpenseTotal(c);
    perCandidate.set(c.id, total);
    totalExpenses += total;
  }
  return { totalExpenses, perCandidate };
}
