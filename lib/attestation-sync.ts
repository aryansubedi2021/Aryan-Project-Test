import { prisma } from "@/lib/db";

export async function syncCandidateFromLatestAttestationFile(
  candidateId: string
) {
  const latest = await prisma.attestationFile.findFirst({
    where: { candidateId },
    orderBy: { uploadedAt: "desc" },
  });

  await prisma.candidate.update({
    where: { id: candidateId },
    data: {
      pccApprovedDate: latest?.pccApprovedDate ?? null,
      pccReferenceNumber: latest?.referenceNumber ?? null,
      pccDispatchNumber: latest?.dispatchNumber ?? null,
    },
  });
}
