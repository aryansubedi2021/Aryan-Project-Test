import { differenceInDays } from "date-fns";
import type { Candidate } from "@prisma/client";

export type PassportAlert = {
  candidate: Pick<
    Candidate,
    "id" | "name" | "passportNumber" | "passportExpiryDate"
  >;
  daysRemaining: number;
  urgency: "red" | "amber" | "yellow";
};

export function getPassportAlerts(
  candidates: Pick<
    Candidate,
    "id" | "name" | "passportNumber" | "passportExpiryDate"
  >[]
): PassportAlert[] {
  const now = new Date();
  const alerts: PassportAlert[] = [];

  for (const candidate of candidates) {
    const daysRemaining = differenceInDays(
      new Date(candidate.passportExpiryDate),
      now
    );
    if (daysRemaining > 90 || daysRemaining < 0) continue;

    let urgency: PassportAlert["urgency"] = "yellow";
    if (daysRemaining < 30) urgency = "red";
    else if (daysRemaining < 60) urgency = "amber";

    alerts.push({ candidate, daysRemaining, urgency });
  }

  return alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);
}
