import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isAdmin } from "@/lib/auth-helpers";
import { countrySchema } from "@/lib/schemas";

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const countries = await prisma.country.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return NextResponse.json(countries);
}

export async function POST(req: Request) {
  const { error, user } = await requireAuth(["ADMIN"]);
  if (error) return error;
  if (!user || !isAdmin(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = countrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const name = parsed.data.name.trim();
  try {
    const country = await prisma.country.create({
      data: { name },
      select: { id: true, name: true },
    });
    return NextResponse.json(country, { status: 201 });
  } catch (e: unknown) {
    if (
      e &&
      typeof e === "object" &&
      "code" in e &&
      (e as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Country already exists" },
        { status: 409 }
      );
    }
    throw e;
  }
}
