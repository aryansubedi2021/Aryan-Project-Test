import nodemailer from "nodemailer";
import { readFile } from "fs/promises";
import path from "path";

export type AttestationEmailPayload = {
  to: string;
  candidateName: string;
  passportNumber: string;
  referenceNumber: string;
  dispatchNumber: string;
  filepath: string;
  filename: string;
};

export type SendEmailResult =
  | { sent: true }
  | { sent: false; error: string };

function getSmtpConfig() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM;

  if (!host || !port || !from) return null;

  return {
    host,
    port: Number(port),
    secure: Number(port) === 465,
    auth: user && pass ? { user, pass } : undefined,
    from,
  };
}

export async function sendAttestationReportEmail(
  payload: AttestationEmailPayload
): Promise<SendEmailResult> {
  const smtp = getSmtpConfig();
  if (!smtp) {
    return {
      sent: false,
      error: "SMTP is not configured (set SMTP_HOST, SMTP_PORT, SMTP_FROM in .env)",
    };
  }

  const fullPath = path.join(
    process.cwd(),
    "public",
    payload.filepath.replace(/^\//, "")
  );

  let pdfBuffer: Buffer;
  try {
    pdfBuffer = await readFile(fullPath);
  } catch {
    return { sent: false, error: "Attestation PDF file not found on disk" };
  }

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: smtp.auth,
  });

  try {
    await transporter.sendMail({
      from: smtp.from,
      to: payload.to,
      subject: `Attestation report — ${payload.candidateName}`,
      text: [
        `Dear ${payload.candidateName},`,
        "",
        "Please find your attestation report attached.",
        "",
        `Passport: ${payload.passportNumber}`,
        `Reference number: ${payload.referenceNumber}`,
        `Dispatch number: ${payload.dispatchNumber}`,
        "",
        "Regards,",
        "Aryan Tracker",
      ].join("\n"),
      attachments: [
        {
          filename: payload.filename,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });
    return { sent: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to send email";
    console.error("Attestation email error:", e);
    return { sent: false, error: message };
  }
}
