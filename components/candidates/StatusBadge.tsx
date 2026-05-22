import { Badge } from "@/components/ui/badge";

const aryanVariant: Record<string, "success" | "warning"> = {
  COMPLETED: "success",
  PENDING: "warning",
};

const pccVariant: Record<string, "success" | "warning" | "danger" | "secondary"> = {
  COMPLETED: "success",
  PENDING: "warning",
  HOLD: "danger",
  INCOMPLETE_DOCUMENT: "danger",
};

const attestationVariant: Record<
  string,
  "success" | "warning" | "secondary" | "default"
> = {
  COMPLETED: "success",
  APPLIED: "default",
  PENDING: "warning",
  NOT_REQUIRED: "secondary",
};

function formatLabel(value: string) {
  return value.replace(/_/g, " ");
}

export function AryanStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={aryanVariant[status] ?? "outline"}>
      {formatLabel(status)}
    </Badge>
  );
}

export function PccStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={pccVariant[status] ?? "outline"}>
      {formatLabel(status)}
    </Badge>
  );
}

export function AttestationStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={attestationVariant[status] ?? "outline"}>
      {formatLabel(status)}
    </Badge>
  );
}
