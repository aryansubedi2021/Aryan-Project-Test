import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, unauthorized } from "@/lib/auth-helpers";
import { syncCandidateFromLatestAttestationFile } from "@/lib/attestation-sync";
import { sendAttestationReportEmail } from "@/lib/email";
import { saveLocalFile, deleteLocalFile } from "@/lib/storage";

type Params = { params: { id: string } };

export async function POST(req: Request, { params }: Params) {
  const { error, user } = await requireAuth(["ADMIN", "OPERATOR"]);
  if (error) return error;
  if (!user) return unauthorized();

  const candidate = await prisma.candidate.findUnique({
    where: { id: params.id },
  });
  if (!candidate) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (candidate.attestationStatus !== "COMPLETED") {
    return NextResponse.json(
      { error: "Attestation must be Completed to upload the PDF report" },
      { status: 400 }
    );
  }
  if (candidate.pccStatus !== "COMPLETED") {
    return NextResponse.json(
      { error: "PCC must be completed before uploading attestation documents",
      },
      { status: 400 }
    );
  }

  if (
    !candidate.pccApprovedDate ||
    !candidate.attestationApproveDate ||
    !candidate.pccReferenceNumber?.trim() ||
    !candidate.pccDispatchNumber?.trim()
  ) {
    return NextResponse.json(
      {
        error:
          "Save Applied details (dates, reference, and dispatch numbers) before uploading",
      },
      { status: 400 }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file || file.type !== "application/pdf") {
    return NextResponse.json(
      { error: "A PDF file is required" },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const filepath = await saveLocalFile(params.id, file.name, buffer);

  const record = await prisma.attestationFile.create({
    data: {
      candidateId: params.id,
      filename: file.name,
      filepath,
      uploadedBy: user.email,
      pccApprovedDate: candidate.pccApprovedDate,
      approveDate: candidate.attestationApproveDate,
      referenceNumber: candidate.pccReferenceNumber.trim(),
      dispatchNumber: candidate.pccDispatchNumber.trim(),
    },
  });

  await syncCandidateFromLatestAttestationFile(params.id);

  const emailResult = await sendAttestationReportEmail({
    to: candidate.email,
    candidateName: candidate.name,
    passportNumber: candidate.passportNumber,
    referenceNumber: candidate.pccReferenceNumber.trim(),
    dispatchNumber: candidate.pccDispatchNumber.trim(),
    filepath: record.filepath,
    filename: record.filename,
  });

  return NextResponse.json(
    {
      ...record,
      emailSent: emailResult.sent,
      emailError: emailResult.sent ? undefined : emailResult.error,
    },
    { status: 201 }
  );
}

export async function DELETE(req: Request, { params }: Params) {
  const { error } = await requireAuth(["ADMIN", "OPERATOR"]);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const fileId = searchParams.get("fileId");
  if (!fileId) {
    return NextResponse.json({ error: "fileId required" }, { status: 400 });
  }

  const file = await prisma.attestationFile.findFirst({
    where: { id: fileId, candidateId: params.id },
  });
  if (!file) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await deleteLocalFile(file.filepath);
  await prisma.attestationFile.delete({ where: { id: fileId } });
  await syncCandidateFromLatestAttestationFile(params.id);

  return NextResponse.json({ success: true });
}
