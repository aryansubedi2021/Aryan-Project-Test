import * as XLSX from "xlsx";
import type { Candidate, Expense } from "@prisma/client";

export type ExportCandidate = Candidate & {
  expenses: Expense[];
  expenseTotal: number;
  autoExpense: number;
};

export function buildCandidatesExcel(candidates: ExportCandidate[]): Buffer {
  const rows = candidates.map((c) => ({
    Name: c.name,
    Mobile: c.mobile,
    Country: c.country,
    "Father Name": c.fatherName,
    "Mother Name": c.motherName,
    "Passport Number": c.passportNumber,
    "Passport Expiry": c.passportExpiryDate.toISOString().split("T")[0],
    "Aryan Status": c.aryanStatus,
    "PCC Status": c.pccStatus,
    "PCC Reason": c.pccReason ?? "",
    "PCC Reference": c.pccReferenceNumber ?? "",
    "PCC Dispatch": c.pccDispatchNumber ?? "",
    "Attestation Status": c.attestationStatus,
    "Auto Expenses": c.autoExpense,
    "Additional Expenses": c.expenses.reduce((s, e) => s + Number(e.total), 0),
    "Total Expenses": c.expenseTotal,
    Notes: c.notes ?? "",
  }));

  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Candidates");
  return Buffer.from(
    XLSX.write(workbook, { type: "buffer", bookType: "xlsx" })
  );
}

export type FinancialSummary = {
  totalReceived: number;
  totalExpenses: number;
  balance: number;
  candidates: Array<{
    name: string;
    passportNumber: string;
    expenseTotal: number;
  }>;
};
