import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, unauthorized } from "@/lib/auth-helpers";
import { bulkStatusSchema } from "@/lib/schemas";
import { logAuditChange } from "@/lib/audit";

export async function PATCH(req: Request) {
  const { error, user } = await requireAuth(["ADMIN", "OPERATOR"]);
  if (error) return error;
  if (!user) return unauthorized();

  const body = await req.json();
  const parsed = bulkStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { candidateIds, aryanStatus, attestationStatus } = parsed.data;
  if (!aryanStatus && !attestationStatus) {
    return NextResponse.json(
      { error: "No status field provided" },
      { status: 400 }
    );
  }

  const candidates = await prisma.candidate.findMany({
    where: { id: { in: candidateIds } },
  });

  const updateData: Record<string, string> = {};
  if (aryanStatus) updateData.aryanStatus = aryanStatus;
  if (attestationStatus) updateData.attestationStatus = attestationStatus;

  await prisma.candidate.updateMany({
    where: { id: { in: candidateIds } },
    data: updateData,
  });

  for (const c of candidates) {
    if (aryanStatus && c.aryanStatus !== aryanStatus) {
      await logAuditChange({
        candidateId: c.id,
        field: "aryanStatus",
        oldValue: c.aryanStatus,
        newValue: aryanStatus,
        changedBy: user.email,
      });
    }
    if (attestationStatus && c.attestationStatus !== attestationStatus) {
      await logAuditChange({
        candidateId: c.id,
        field: "attestationStatus",
        oldValue: c.attestationStatus,
        newValue: attestationStatus,
        changedBy: user.email,
      });
    }
  }

  return NextResponse.json({ updated: candidateIds.length });
}
