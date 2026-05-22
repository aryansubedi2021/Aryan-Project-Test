const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  await prisma.receivedMoney.deleteMany();
  await prisma.attestationFile.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.candidate.deleteMany();
  await prisma.settings.deleteMany();
  console.log("Cleared: candidates, received money, attestation files, audit logs, settings");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
