export const SETTINGS_KEYS = {
  RECEIVED_AMOUNT: "received_amount",
  ARYAN_COMPLETED_FEE: "aryan_completed_fee",
  ATTESTATION_COMPLETED_FEE: "attestation_completed_fee",
} as const;

export const DEFAULT_FEES = {
  aryan_completed_fee: "500",
  attestation_completed_fee: "500",
  received_amount: "0",
};

export const PCC_REASON_OPTIONS = [
  "Document pending from client",
  "Police verification delay",
  "Address verification pending",
  "Payment pending",
  "Other",
] as const;

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin",
  OPERATOR: "Operator",
  VIEWER: "Viewer",
};
