import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";
import { getCandidateExpenseTotal, getAutoExpenseTotal } from "@/lib/expenses";
import { buildCandidatesExcel } from "@/lib/export";

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const candidates = await prisma.candidate.findMany({
    include: { expenses: true },
    orderBy: { name: "asc" },
  });

  const exportData = await Promise.all(
    candidates.map(async (c) => ({
      ...c,
      expenseTotal: await getCandidateExpenseTotal(c),
      autoExpense: await getAutoExpenseTotal(c),
    }))
  );

  const buffer = buildCandidatesExcel(exportData);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="candidates-${Date.now()}.xlsx"`,
    },
  });
}
