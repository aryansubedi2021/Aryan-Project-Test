import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";
import { getGlobalExpenseTotals } from "@/lib/expenses";
import { getReceivedAmount } from "@/lib/settings";
import { getPassportAlerts } from "@/lib/passport-alerts";

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const candidates = await prisma.candidate.findMany({
    include: { expenses: true },
    orderBy: { createdAt: "desc" },
  });

  const { totalExpenses } = await getGlobalExpenseTotals(candidates);
  const totalReceived = await getReceivedAmount();
  const balance = totalReceived - totalExpenses;

  const passportAlerts = getPassportAlerts(candidates);

  const statusCounts = {
    aryanCompleted: candidates.filter((c) => c.aryanStatus === "COMPLETED").length,
    pccCompleted: candidates.filter((c) => c.pccStatus === "COMPLETED").length,
    attestationCompleted: candidates.filter(
      (c) => c.attestationStatus === "COMPLETED"
    ).length,
    total: candidates.length,
  };

  return NextResponse.json({
    totalReceived,
    totalExpenses,
    balance,
    passportAlerts,
    statusCounts,
  });
}
