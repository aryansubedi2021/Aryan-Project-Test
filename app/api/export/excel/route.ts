import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";
import { getCandidateExpenseTotal } from "@/lib/expenses";
import { buildCandidatesExcel } from "@/lib/export";

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const candidates = await prisma.candidate.findMany({
    orderBy: { name: "asc" },
    include: { country: { select: { name: true } } },
  });

  const exportData = candidates.map((c) => ({
    ...c,
    expenses: getCandidateExpenseTotal(c),
  }));

  const buffer = buildCandidatesExcel(exportData);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="candidates-${Date.now()}.xlsx"`,
    },
  });
}
