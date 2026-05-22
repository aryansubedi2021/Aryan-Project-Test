import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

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
      pccApprovedDate: new Date("2024-01-15"),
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

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
