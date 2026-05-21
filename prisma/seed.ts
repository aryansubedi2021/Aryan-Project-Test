import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SETTINGS_KEYS, DEFAULT_FEES } from "../lib/constants";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);

  await prisma.user.upsert({
    where: { email: "admin@aryan.local" },
    update: {},
    create: {
      email: "admin@aryan.local",
      name: "Admin User",
      passwordHash,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "operator@aryan.local" },
    update: {},
    create: {
      email: "operator@aryan.local",
      name: "Operator User",
      passwordHash: await bcrypt.hash("operator123", 10),
      role: "OPERATOR",
    },
  });

  await prisma.user.upsert({
    where: { email: "viewer@aryan.local" },
    update: {},
    create: {
      email: "viewer@aryan.local",
      name: "Viewer User",
      passwordHash: await bcrypt.hash("viewer123", 10),
      role: "VIEWER",
    },
  });

  for (const [key, value] of Object.entries({
    [SETTINGS_KEYS.RECEIVED_AMOUNT]: DEFAULT_FEES.received_amount,
    [SETTINGS_KEYS.ARYAN_COMPLETED_FEE]: DEFAULT_FEES.aryan_completed_fee,
    [SETTINGS_KEYS.ATTESTATION_COMPLETED_FEE]:
      DEFAULT_FEES.attestation_completed_fee,
  })) {
    await prisma.settings.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  const samples = [
    {
      name: "Rajesh Kumar",
      mobile: "9876543210",
      country: "UAE",
      fatherName: "Suresh Kumar",
      motherName: "Lata Kumar",
      passportNumber: "P1234567",
      passportExpiryDate: new Date("2026-06-15"),
      notes: "Priority processing",
      aryanStatus: "COMPLETED" as const,
      pccStatus: "COMPLETED" as const,
      pccReferenceNumber: "PCC-2024-001",
      pccDispatchNumber: "DSP-8891",
      attestationStatus: "COMPLETED" as const,
    },
    {
      name: "Amit Sharma",
      mobile: "9123456780",
      country: "Saudi Arabia",
      fatherName: "Ramesh Sharma",
      motherName: "Sunita Sharma",
      passportNumber: "P7654321",
      passportExpiryDate: new Date("2025-07-20"),
      aryanStatus: "PENDING" as const,
      pccStatus: "HOLD" as const,
      pccReason: "Police verification delay",
      attestationStatus: "PENDING" as const,
    },
    {
      name: "Priya Nair",
      mobile: "9988776655",
      country: "Qatar",
      fatherName: "Gopal Nair",
      motherName: "Meera Nair",
      passportNumber: "P9988776",
      passportExpiryDate: new Date("2025-04-10"),
      aryanStatus: "COMPLETED" as const,
      pccStatus: "INCOMPLETE_DOCUMENT" as const,
      pccReason: "Document pending from client",
      attestationStatus: "NOT_REQUIRED" as const,
    },
  ];

  for (const data of samples) {
    await prisma.candidate.upsert({
      where: { passportNumber: data.passportNumber },
      update: data,
      create: data,
    });
  }

  const amit = await prisma.candidate.findUnique({
    where: { passportNumber: "P7654321" },
  });
  if (amit) {
    const existing = await prisma.expense.findFirst({
      where: { candidateId: amit.id, particulars: "Courier charges" },
    });
    if (!existing) {
      await prisma.expense.create({
        data: {
          candidateId: amit.id,
          particulars: "Courier charges",
          rate: 150,
          quantity: 2,
          total: 300,
          expenseDate: new Date(),
        },
      });
    }
  }

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
