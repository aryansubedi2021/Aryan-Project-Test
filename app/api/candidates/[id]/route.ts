import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, canWrite, forbidden, unauthorized } from "@/lib/auth-helpers";
import { candidateSchema, statusUpdateSchema } from "@/lib/schemas";
import { logAuditChanges } from "@/lib/audit";
import { getCandidateExpenseTotal, getAutoExpenseTotal } from "@/lib/expenses";

type Params = { params: { id: string } };

const AUDIT_FIELDS = [
  "aryanStatus",
  "pccStatus",
  "pccReason",
  "pccReferenceNumber",
  "pccDispatchNumber",
  "attestationStatus",
] as const;

export async function GET(_req: Request, { params }: Params) {
  const { error } = await requireAuth();
  if (error) return error;

  const candidate = await prisma.candidate.findUnique({
    where: { id: params.id },
    include: {
      expenses: { orderBy: { expenseDate: "desc" } },
      attestationFiles: { orderBy: { uploadedAt: "desc" } },
      auditLogs: { orderBy: { changedAt: "desc" } },
    },
  });

  if (!candidate) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [expenseTotal, autoExpense] = await Promise.all([
    getCandidateExpenseTotal(candidate),
    getAutoExpenseTotal(candidate),
  ]);

  return NextResponse.json({ ...candidate, expenseTotal, autoExpense });
}

export async function PATCH(req: Request, { params }: Params) {
  const { error, user } = await requireAuth(["ADMIN", "OPERATOR"]);
  if (error) return error;
  if (!user) return unauthorized();

  const existing = await prisma.candidate.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();

  if (body._type === "status") {
    const parsed = statusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const data = parsed.data;

    if (
      (data.pccStatus === "HOLD" ||
        data.pccStatus === "INCOMPLETE_DOCUMENT") &&
      !data.pccReason &&
      !existing.pccReason
    ) {
      return NextResponse.json(
        { error: "PCC reason is required for Hold or Incomplete Document" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = { ...data };
    if (data.pccStatus && data.pccStatus !== "COMPLETED") {
      updateData.pccReferenceNumber = null;
      updateData.pccDispatchNumber = null;
    }
    if (data.pccStatus && !["HOLD", "INCOMPLETE_DOCUMENT"].includes(data.pccStatus)) {
      updateData.pccReason = null;
    }

    const updated = await prisma.candidate.update({
      where: { id: params.id },
      data: updateData,
      include: {
        expenses: true,
        attestationFiles: true,
        auditLogs: true,
      },
    });

    const changes = AUDIT_FIELDS.map((f) => ({
      field: f,
      oldValue: String(existing[f as keyof typeof existing] ?? ""),
      newValue: String(updated[f as keyof typeof updated] ?? ""),
    })).filter((c) => c.oldValue !== c.newValue);

    await logAuditChanges(params.id, user.email, changes);

    const expenseTotal = await getCandidateExpenseTotal(updated);
    const autoExpense = await getAutoExpenseTotal(updated);
    return NextResponse.json({ ...updated, expenseTotal, autoExpense });
  }

  const parsed = candidateSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const updated = await prisma.candidate.update({
    where: { id: params.id },
    data: {
      ...data,
      ...(data.passportExpiryDate
        ? { passportExpiryDate: new Date(data.passportExpiryDate) }
        : {}),
    },
    include: { expenses: true, attestationFiles: true, auditLogs: true },
  });

  const masterFields = [
    "name",
    "mobile",
    "country",
    "fatherName",
    "motherName",
    "passportNumber",
    "passportExpiryDate",
    "notes",
  ] as const;

  const masterChanges = masterFields
    .filter((f) => data[f as keyof typeof data] !== undefined)
    .map((f) => ({
      field: f,
      oldValue: formatAuditValue(existing[f as keyof typeof existing]),
      newValue: formatAuditValue(updated[f as keyof typeof updated]),
    }));

  await logAuditChanges(params.id, user.email, masterChanges);

  const expenseTotal = await getCandidateExpenseTotal(updated);
  const autoExpense = await getAutoExpenseTotal(updated);
  return NextResponse.json({ ...updated, expenseTotal, autoExpense });
}

function formatAuditValue(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

export async function DELETE(_req: Request, { params }: Params) {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  await prisma.candidate.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
