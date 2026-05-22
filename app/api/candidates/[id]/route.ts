import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAuth, unauthorized } from "@/lib/auth-helpers";
import { candidateSchema, statusUpdateSchema } from "@/lib/schemas";
import { logAuditChanges } from "@/lib/audit";
import { syncCandidateFromLatestAttestationFile } from "@/lib/attestation-sync";
import { deleteLocalFile } from "@/lib/storage";

type Params = { params: { id: string } };

const AUDIT_FIELDS = [
  "aryanStatus",
  "pccStatus",
  "pccReason",
  "pccApprovedDate",
  "pccReferenceNumber",
  "pccDispatchNumber",
  "attestationStatus",
] as const;

function effectivePccStatus(
  existing: string,
  data: { pccStatus?: string }
): string {
  return data.pccStatus ?? existing;
}

function effectiveAttestationStatus(
  existing: string,
  data: { attestationStatus?: string }
): string {
  return data.attestationStatus ?? existing;
}

function buildStatusUpdateData(
  data: Record<string, unknown>
): Prisma.CandidateUpdateInput {
  const update: Prisma.CandidateUpdateInput = {};
  if (data.aryanStatus !== undefined) {
    update.aryanStatus = data.aryanStatus as Prisma.CandidateUpdateInput["aryanStatus"];
  }
  if (data.pccStatus !== undefined) {
    update.pccStatus = data.pccStatus as Prisma.CandidateUpdateInput["pccStatus"];
  }
  if (data.pccReason !== undefined) {
    update.pccReason = data.pccReason as string | null;
  }
  if (data.attestationStatus !== undefined) {
    update.attestationStatus =
      data.attestationStatus as Prisma.CandidateUpdateInput["attestationStatus"];
  }
  return update;
}

export async function GET(_req: Request, { params }: Params) {
  try {
    const { error } = await requireAuth();
    if (error) return error;

    const candidate = await prisma.candidate.findUnique({
      where: { id: params.id },
      include: {
        attestationFiles: { orderBy: { uploadedAt: "desc" } },
        auditLogs: { orderBy: { changedAt: "desc" }, take: 100 },
      },
    });

    if (!candidate) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(candidate);
  } catch (e) {
    console.error("GET candidate error:", e);
    return NextResponse.json(
      { error: "Failed to load candidate" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request, { params }: Params) {
  try {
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
          { error: "Invalid status update" },
          { status: 400 }
        );
      }
      const data = parsed.data;

      const pccStatus = effectivePccStatus(existing.pccStatus, data);
      const attestationStatus = effectiveAttestationStatus(
        existing.attestationStatus,
        data
      );

      if (
        data.attestationStatus &&
        data.attestationStatus !== "PENDING" &&
        pccStatus !== "COMPLETED"
      ) {
        return NextResponse.json(
          {
            error:
              "PCC must be completed before attestation status can be updated",
          },
          { status: 400 }
        );
      }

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

      const updateData = buildStatusUpdateData(data);

      if (data.pccStatus && data.pccStatus !== "COMPLETED") {
        updateData.attestationStatus = "PENDING";
        updateData.pccApprovedDate = null;
        updateData.pccReferenceNumber = null;
        updateData.pccDispatchNumber = null;
        await deleteAllAttestationFiles(params.id);
      }

      if (data.attestationStatus && data.attestationStatus !== "COMPLETED") {
        updateData.pccApprovedDate = null;
        updateData.pccReferenceNumber = null;
        updateData.pccDispatchNumber = null;
        await deleteAllAttestationFiles(params.id);
      }

      if (
        data.pccStatus &&
        !["HOLD", "INCOMPLETE_DOCUMENT"].includes(data.pccStatus)
      ) {
        updateData.pccReason = null;
      }

      await prisma.candidate.update({
        where: { id: params.id },
        data: updateData,
      });

      if (attestationStatus === "COMPLETED") {
        await syncCandidateFromLatestAttestationFile(params.id);
      }

      const refreshed = await prisma.candidate.findUnique({
        where: { id: params.id },
        include: {
          attestationFiles: { orderBy: { uploadedAt: "desc" } },
          auditLogs: { orderBy: { changedAt: "desc" }, take: 100 },
        },
      });

      if (!refreshed) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }

      const changes = AUDIT_FIELDS.map((f) => ({
        field: f,
        oldValue: formatAuditValue(existing[f as keyof typeof existing]),
        newValue: formatAuditValue(refreshed[f as keyof typeof refreshed]),
      })).filter((c) => c.oldValue !== c.newValue);

      await logAuditChanges(params.id, user.email, changes);

      return NextResponse.json(refreshed);
    }

    const parsed = candidateSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid candidate data" },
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
      include: {
        attestationFiles: { orderBy: { uploadedAt: "desc" } },
        auditLogs: { orderBy: { changedAt: "desc" }, take: 100 },
      },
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

    return NextResponse.json(updated);
  } catch (e) {
    console.error("PATCH candidate error:", e);
    return NextResponse.json(
      { error: "Failed to update candidate" },
      { status: 500 }
    );
  }
}

async function deleteAllAttestationFiles(candidateId: string) {
  const files = await prisma.attestationFile.findMany({
    where: { candidateId },
  });
  for (const file of files) {
    await deleteLocalFile(file.filepath);
  }
  await prisma.attestationFile.deleteMany({ where: { candidateId } });
}

function formatAuditValue(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { error } = await requireAuth(["ADMIN"]);
    if (error) return error;

    await prisma.candidate.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("DELETE candidate error:", e);
    return NextResponse.json(
      { error: "Failed to delete candidate" },
      { status: 500 }
    );
  }
}
