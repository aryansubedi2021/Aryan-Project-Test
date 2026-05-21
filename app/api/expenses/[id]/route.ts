import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";

type Params = { params: { id: string } };

export async function DELETE(_req: Request, { params }: Params) {
  const { error } = await requireAuth(["ADMIN", "OPERATOR"]);
  if (error) return error;

  await prisma.expense.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
