import { Decimal } from "@prisma/client/runtime/library";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, canWrite, forbidden } from "@/lib/auth-helpers";
import { receivedMoneySchema } from "@/lib/schemas";

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const entries = await prisma.receivedMoney.findMany({
    orderBy: { receivedDate: "desc" },
  });

  return NextResponse.json({
    entries: entries.map((entry) => ({
      ...entry,
      amount: Number(entry.amount),
    })),
  });
}

export async function POST(req: Request) {
  const { error, user } = await requireAuth(["ADMIN", "OPERATOR"]);
  if (error) return error;
  if (!user || !canWrite(user.role)) return forbidden();

  const body = await req.json();
  const parsed = receivedMoneySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { amount, receivedDate, notes } = parsed.data;
  const entry = await prisma.receivedMoney.create({
    data: {
      amount: new Decimal(amount),
      receivedDate: new Date(receivedDate),
      notes: notes || null,
    },
  });

  return NextResponse.json(
    {
      ...entry,
      amount: Number(entry.amount),
    },
    { status: 201 }
  );
}
