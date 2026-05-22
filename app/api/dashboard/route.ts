import { addDays } from "date-fns";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";
import { COMPLETED_STATUS_FEE } from "@/lib/expenses";
import { getReceivedAmount } from "@/lib/settings";
import { getAttestationExpiryAlerts } from "@/lib/attestation";
import { getPassportAlerts } from "@/lib/passport-alerts";

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const now = new Date();
  const alertWindowEnd = addDays(now, 90);

  const [
    aryanCompleted,
    pccCompleted,
    attestationCompleted,
    total,
    totalReceived,
    expenseStatuses,
    passportCandidates,
    attestationFiles,
  ] = await Promise.all([
    prisma.candidate.count({ where: { aryanStatus: "COMPLETED" } }),
    prisma.candidate.count({ where: { pccStatus: "COMPLETED" } }),
    prisma.candidate.count({ where: { attestationStatus: "COMPLETED" } }),
    prisma.candidate.count(),
    getReceivedAmount(),
    prisma.candidate.findMany({
      select: { aryanStatus: true, attestationStatus: true },
    }),
    prisma.candidate.findMany({
      where: {
        passportExpiryDate: { gte: now, lte: alertWindowEnd },
      },
      select: {
        id: true,
        name: true,
        passportNumber: true,
        passportExpiryDate: true,
      },
      orderBy: { passportExpiryDate: "asc" },
    }),
    prisma.attestationFile.findMany({
      where: {
        pccApprovedDate: { not: null },
        candidate: { attestationStatus: "COMPLETED" },
      },
      select: {
        id: true,
        filename: true,
        pccApprovedDate: true,
        candidate: {
          select: {
            id: true,
            name: true,
            passportNumber: true,
            attestationStatus: true,
          },
        },
      },
    }),
  ]);

  let totalExpenses = 0;
  for (const c of expenseStatuses) {
    if (c.aryanStatus === "COMPLETED") totalExpenses += COMPLETED_STATUS_FEE;
    if (c.attestationStatus === "COMPLETED") totalExpenses += COMPLETED_STATUS_FEE;
  }

  const balance = totalReceived - totalExpenses;
  const passportAlerts = getPassportAlerts(passportCandidates);
  const attestationAlerts = getAttestationExpiryAlerts(attestationFiles);

  return NextResponse.json({
    totalReceived,
    totalExpenses,
    balance,
    passportAlerts,
    attestationAlerts,
    statusCounts: {
      aryanCompleted,
      pccCompleted,
      attestationCompleted,
      total,
    },
  });
}
