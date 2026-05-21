import { NextResponse } from "next/server";
import { Decimal } from "@prisma/client/runtime/library";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";
import { expenseSchema } from "@/lib/schemas";

type Params = { params: { id: string } };

export async function POST(req: Request, { params }: Params) {
  const { error } = await requireAuth(["ADMIN", "OPERATOR"]);
  if (error) return error;

  const body = await req.json();
  const parsed = expenseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { particulars, rate, quantity, expenseDate } = parsed.data;
  const total = rate * quantity;

  const expense = await prisma.expense.create({
    data: {
      candidateId: params.id,
      particulars,
      rate: new Decimal(rate),
      quantity,
      total: new Decimal(total),
      expenseDate: expenseDate ? new Date(expenseDate) : new Date(),
    },
  });

  return NextResponse.json(expense, { status: 201 });
}
