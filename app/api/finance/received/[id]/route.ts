import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, canWrite, forbidden } from "@/lib/auth-helpers";

type Params = { params: { id: string } };

export async function DELETE(_req: Request, { params }: Params) {
  const { error, user } = await requireAuth(["ADMIN", "OPERATOR"]);
  if (error) return error;
  if (!user || !canWrite(user.role)) return forbidden();

  try {
    await prisma.receivedMoney.delete({ where: { id: params.id } });
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2025"
    ) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    throw e;
  }

  return NextResponse.json({ success: true });
}
