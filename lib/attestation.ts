import { addDays, differenceInDays } from "date-fns";

export const ATTESTATION_VALIDITY_DAYS = 90;

export function getAttestationExpiryDate(
  pccApprovedDate: Date | string
): Date {
  return addDays(new Date(pccApprovedDate), ATTESTATION_VALIDITY_DAYS);
}

export function getAttestationValidity(pccApprovedDate: Date | string | null): {
  expiryDate: Date | null;
  daysRemaining: number | null;
  isValid: boolean;
  urgency: "expired" | "red" | "amber" | "green" | null;
} {
  if (!pccApprovedDate) {
    return {
      expiryDate: null,
      daysRemaining: null,
      isValid: false,
      urgency: null,
    };
  }

  const expiryDate = getAttestationExpiryDate(pccApprovedDate);
  const daysRemaining = differenceInDays(expiryDate, new Date());

  if (daysRemaining < 0) {
    return {
      expiryDate,
      daysRemaining,
      isValid: false,
      urgency: "expired",
    };
  }

  let urgency: "red" | "amber" | "green" = "green";
  if (daysRemaining < 30) urgency = "red";
  else if (daysRemaining < 60) urgency = "amber";

  return {
    expiryDate,
    daysRemaining,
    isValid: true,
    urgency,
  };
}

export type AttestationExpiryAlert = {
  candidate: {
    id: string;
    name: string;
    passportNumber: string;
    pccApprovedDate: Date;
  };
  fileId: string;
  filename: string;
  expiryDate: Date;
  daysRemaining: number;
  urgency: "expired" | "red" | "amber";
};

export function getAttestationExpiryAlerts(
  files: Array<{
    id: string;
    filename: string;
    pccApprovedDate: Date | null;
    candidate: {
      id: string;
      name: string;
      passportNumber: string;
      attestationStatus: string;
    };
  }>
): AttestationExpiryAlert[] {
  const alerts: AttestationExpiryAlert[] = [];

  for (const file of files) {
    if (
      file.candidate.attestationStatus !== "COMPLETED" ||
      !file.pccApprovedDate
    ) {
      continue;
    }

    const { expiryDate, daysRemaining, urgency, isValid } =
      getAttestationValidity(file.pccApprovedDate);

    if (!expiryDate || daysRemaining === null) continue;

    if (!isValid) {
      alerts.push({
        candidate: {
          id: file.candidate.id,
          name: file.candidate.name,
          passportNumber: file.candidate.passportNumber,
          pccApprovedDate: new Date(file.pccApprovedDate),
        },
        fileId: file.id,
        filename: file.filename,
        expiryDate,
        daysRemaining,
        urgency: "expired",
      });
      continue;
    }

    if (daysRemaining <= 90 && urgency && urgency !== "green") {
      alerts.push({
        candidate: {
          id: file.candidate.id,
          name: file.candidate.name,
          passportNumber: file.candidate.passportNumber,
          pccApprovedDate: new Date(file.pccApprovedDate),
        },
        fileId: file.id,
        filename: file.filename,
        expiryDate,
        daysRemaining,
        urgency,
      });
    }
  }

  return alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);
}
