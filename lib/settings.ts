import { prisma } from "@/lib/db";
import { DEFAULT_FEES, SETTINGS_KEYS } from "@/lib/constants";

export async function getSetting(key: string): Promise<string> {
  const row = await prisma.settings.findUnique({ where: { key } });
  if (row) return row.value;
  return DEFAULT_FEES[key as keyof typeof DEFAULT_FEES] ?? "0";
}

export async function getNumericSetting(key: string): Promise<number> {
  const value = await getSetting(key);
  return parseFloat(value) || 0;
}

export async function setSetting(key: string, value: string) {
  await prisma.settings.upsert({
    where: { key },
    create: { key, value },
    update: { value },
  });
}

export async function getExpenseFees() {
  const [aryanFee, attestationFee] = await Promise.all([
    getNumericSetting(SETTINGS_KEYS.ARYAN_COMPLETED_FEE),
    getNumericSetting(SETTINGS_KEYS.ATTESTATION_COMPLETED_FEE),
  ]);
  return { aryanFee, attestationFee };
}

export async function getReceivedAmount(): Promise<number> {
  return getNumericSetting(SETTINGS_KEYS.RECEIVED_AMOUNT);
}
