import * as XLSX from "xlsx";
import type { Candidate, Country } from "@prisma/client";
import { getAttestationExpiryDate } from "@/lib/attestation";

export type ExportCandidate = Candidate & {
  country: Pick<Country, "name">;
  expenses: number;
};

export function buildCandidatesExcel(candidates: ExportCandidate[]): Buffer {
  const rows = candidates.map((c) => ({
    Name: c.name,
    Mobile: c.mobile,
    Email: c.email,
    "Email Password": c.emailPassword,
    Country: c.country.name,
    "Passport Number": c.passportNumber,
    "Passport Expiry": c.passportExpiryDate.toISOString().split("T")[0],
    "Aryan Status": c.aryanStatus,
    "PCC Status": c.pccStatus,
    "PCC Reason": c.pccReason ?? "",
    "PCC Approved Date": c.pccApprovedDate
      ? c.pccApprovedDate.toISOString().split("T")[0]
      : "",
    "PCC Reference": c.pccReferenceNumber ?? "",
    "PCC Dispatch": c.pccDispatchNumber ?? "",
    "Attestation Status": c.attestationStatus,
    "Attestation Expiry": c.pccApprovedDate
      ? getAttestationExpiryDate(c.pccApprovedDate).toISOString().split("T")[0]
      : "",
    Expenses: c.expenses,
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
