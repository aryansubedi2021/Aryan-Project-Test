import { prisma } from "@/lib/db";

export async function logAuditChange(params: {
  candidateId: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  changedBy: string;
}) {
  if (params.oldValue === params.newValue) return;
  await prisma.auditLog.create({
    data: {
      candidateId: params.candidateId,
      field: params.field,
      oldValue: params.oldValue,
      newValue: params.newValue,
      changedBy: params.changedBy,
    },
  });
}

export async function logAuditChanges(
  candidateId: string,
  changedBy: string,
  changes: Array<{
    field: string;
    oldValue: string | null;
    newValue: string | null;
  }>
) {
  for (const change of changes) {
    await logAuditChange({ candidateId, changedBy, ...change });
  }
}
