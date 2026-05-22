import { prisma } from "@/lib/db";

export async function getReceivedAmount(): Promise<number> {
  const result = await prisma.receivedMoney.aggregate({
    _sum: { amount: true },
  });

  return result._sum.amount !== null ? Number(result._sum.amount) : 0;
}
