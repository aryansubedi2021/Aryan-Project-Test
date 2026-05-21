import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth-helpers";
import { userSchema } from "@/lib/schemas";

type Params = { params: { id: string } };

export async function PATCH(req: Request, { params }: Params) {
  const { error, user: sessionUser } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const body = await req.json();
  const parsed = userSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.email) data.email = parsed.data.email.toLowerCase();
  if (parsed.data.password) {
    data.passwordHash = await bcrypt.hash(parsed.data.password, 10);
    delete data.password;
  }

  const updated = await prisma.user.update({
    where: { id: params.id },
    data,
    select: { id: true, name: true, email: true, role: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: Params) {
  const { error, user } = await requireAuth(["ADMIN"]);
  if (error) return error;
  if (user?.id === params.id) {
    return NextResponse.json(
      { error: "Cannot delete your own account" },
      { status: 400 }
    );
  }

  await prisma.user.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
