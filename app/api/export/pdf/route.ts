import { NextResponse } from "next/server";
import React from "react";
import { renderToBuffer, Document } from "@react-pdf/renderer";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";
import { getGlobalExpenseTotals } from "@/lib/expenses";
import { getReceivedAmount } from "@/lib/settings";
import { FinancialPdfDocument } from "@/components/reports/FinancialPdfDocument";

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const candidates = await prisma.candidate.findMany({
    include: { expenses: true },
    orderBy: { name: "asc" },
  });

  const { totalExpenses, perCandidate } =
    await getGlobalExpenseTotals(candidates);
  const totalReceived = await getReceivedAmount();
  const balance = totalReceived - totalExpenses;

  const summary = {
    totalReceived,
    totalExpenses,
    balance,
    candidates: candidates.map((c) => ({
      name: c.name,
      passportNumber: c.passportNumber,
      expenseTotal: perCandidate.get(c.id) ?? 0,
    })),
    generatedAt: new Date().toISOString(),
  };

  const buffer = await renderToBuffer(
    React.createElement(FinancialPdfDocument, { summary }) as React.ReactElement<
      React.ComponentProps<typeof Document>
    >
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="financial-summary-${Date.now()}.pdf"`,
    },
  });
}
