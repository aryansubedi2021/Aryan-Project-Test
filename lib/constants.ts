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
