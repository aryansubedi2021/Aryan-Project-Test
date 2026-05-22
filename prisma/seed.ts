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

  console.log("Seed completed (users only — no sample candidates).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
