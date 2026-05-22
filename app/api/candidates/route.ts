import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, canWrite, forbidden } from "@/lib/auth-helpers";
import { candidateSchema } from "@/lib/schemas";
import type { Prisma } from "@prisma/client";

export async function GET(req: Request) {
  const { error } = await requireAuth();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") ?? "";
  const countryId = searchParams.get("country");
  const aryanStatus = searchParams.get("aryanStatus");
  const pccStatus = searchParams.get("pccStatus");
  const attestationStatus = searchParams.get("attestationStatus");

  const where: Prisma.CandidateWhereInput = {};

  if (countryId) where.countryId = countryId;
  if (aryanStatus) where.aryanStatus = aryanStatus as "COMPLETED" | "PENDING";
  if (pccStatus)
    where.pccStatus = pccStatus as
      | "COMPLETED"
      | "PENDING"
      | "HOLD"
      | "INCOMPLETE_DOCUMENT";
  if (attestationStatus)
    where.attestationStatus = attestationStatus as
      | "PENDING"
      | "NOT_REQUIRED"
      | "COMPLETED";

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { mobile: { contains: search } },
      { email: { contains: search, mode: "insensitive" } },
      { passportNumber: { contains: search, mode: "insensitive" } },
    ];
  }

  const [candidates, countries] = await Promise.all([
    prisma.candidate.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        name: true,
        mobile: true,
        passportNumber: true,
        countryId: true,
        country: { select: { name: true } },
        aryanStatus: true,
        pccStatus: true,
        attestationStatus: true,
        updatedAt: true,
      },
    }),
    prisma.country.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return NextResponse.json({
    candidates: candidates.map((c) => ({
      id: c.id,
      name: c.name,
      mobile: c.mobile,
      passportNumber: c.passportNumber,
      countryId: c.countryId,
      country: c.country.name,
      aryanStatus: c.aryanStatus,
      pccStatus: c.pccStatus,
      attestationStatus: c.attestationStatus,
      updatedAt: c.updatedAt,
    })),
    countries,
  });
}

export async function POST(req: Request) {
  const { error, user } = await requireAuth(["ADMIN", "OPERATOR"]);
  if (error) return error;
  if (!user || !canWrite(user.role)) return forbidden();

  const body = await req.json();
  const parsed = candidateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const country = await prisma.country.findUnique({
    where: { id: data.countryId },
  });
  if (!country) {
    return NextResponse.json({ error: "Invalid country" }, { status: 400 });
  }

  try {
    const candidate = await prisma.candidate.create({
      data: {
        name: data.name,
        mobile: data.mobile,
        email: data.email,
        emailPassword: data.emailPassword,
        countryId: data.countryId,
        passportNumber: data.passportNumber,
        passportExpiryDate: new Date(data.passportExpiryDate),
        notes: data.notes ?? null,
      },
      include: { country: { select: { id: true, name: true } } },
    });
    return NextResponse.json(candidate, { status: 201 });
  } catch (e: unknown) {
    if (
      e &&
      typeof e === "object" &&
      "code" in e &&
      (e as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Passport number already exists" },
        { status: 409 }
      );
    }
    throw e;
  }
}
