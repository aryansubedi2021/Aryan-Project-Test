import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isAdmin } from "@/lib/auth-helpers";

type Params = { params: { id: string } };

export async function DELETE(_req: Request, { params }: Params) {
  const { error, user } = await requireAuth(["ADMIN"]);
  if (error) return error;
  if (!user || !isAdmin(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await prisma.country.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    if (
      e &&
      typeof e === "object" &&
      "code" in e &&
      (e as { code: string }).code === "P2003"
    ) {
      return NextResponse.json(
        { error: "Cannot delete: country is used by candidates" },
        { status: 409 }
      );
    }
    if (
      e &&
      typeof e === "object" &&
      "code" in e &&
      (e as { code: string }).code === "P2025"
    ) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    throw e;
  }
}
