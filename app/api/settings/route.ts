import { NextResponse } from "next/server";
import { requireAuth, isAdmin, forbidden } from "@/lib/auth-helpers";
import { settingsSchema } from "@/lib/schemas";
import { getSetting, setSetting } from "@/lib/settings";
import { SETTINGS_KEYS } from "@/lib/constants";

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const [received_amount, aryan_completed_fee, attestation_completed_fee] =
    await Promise.all([
      getSetting(SETTINGS_KEYS.RECEIVED_AMOUNT),
      getSetting(SETTINGS_KEYS.ARYAN_COMPLETED_FEE),
      getSetting(SETTINGS_KEYS.ATTESTATION_COMPLETED_FEE),
    ]);

  return NextResponse.json({
    received_amount: parseFloat(received_amount),
    aryan_completed_fee: parseFloat(aryan_completed_fee),
    attestation_completed_fee: parseFloat(attestation_completed_fee),
  });
}

export async function PATCH(req: Request) {
  const { error, user } = await requireAuth(["ADMIN"]);
  if (error) return error;
  if (!user || !isAdmin(user.role)) return forbidden();

  const body = await req.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.received_amount !== undefined) {
    await setSetting(
      SETTINGS_KEYS.RECEIVED_AMOUNT,
      String(data.received_amount)
    );
  }
  if (data.aryan_completed_fee !== undefined) {
    await setSetting(
      SETTINGS_KEYS.ARYAN_COMPLETED_FEE,
      String(data.aryan_completed_fee)
    );
  }
  if (data.attestation_completed_fee !== undefined) {
    await setSetting(
      SETTINGS_KEYS.ATTESTATION_COMPLETED_FEE,
      String(data.attestation_completed_fee)
    );
  }

  return NextResponse.json({ success: true });
}
