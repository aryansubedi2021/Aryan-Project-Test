import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, unauthorized } from "@/lib/auth-helpers";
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
      { error: "Attestation must be Completed to upload PDF" },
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
    },
  });

  return NextResponse.json(record, { status: 201 });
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
  return NextResponse.json({ success: true });
}
