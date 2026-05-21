"use client";

import { PCC_REASON_OPTIONS } from "@/lib/constants";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type PccStatus = "COMPLETED" | "PENDING" | "HOLD" | "INCOMPLETE_DOCUMENT";

type Props = {
  pccStatus: PccStatus;
  pccReason: string | null;
  pccReferenceNumber: string | null;
  pccDispatchNumber: string | null;
  onChange: (field: string, value: string) => void;
  disabled?: boolean;
};

export function PccStatusField({
  pccStatus,
  pccReason,
  pccReferenceNumber,
  pccDispatchNumber,
  onChange,
  disabled,
}: Props) {
  const showReason =
    pccStatus === "HOLD" || pccStatus === "INCOMPLETE_DOCUMENT";
  const refsEnabled = pccStatus === "COMPLETED";

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="space-y-2">
        <Label>PCC status</Label>
        <Select
          value={pccStatus}
          onValueChange={(v) => onChange("pccStatus", v)}
          disabled={disabled}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="HOLD">Hold</SelectItem>
            <SelectItem value="INCOMPLETE_DOCUMENT">
              Incomplete Document
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {showReason && (
        <div className="space-y-2">
          <Label>Reason</Label>
          <Select
            value={
              pccReason &&
              PCC_REASON_OPTIONS.includes(
                pccReason as (typeof PCC_REASON_OPTIONS)[number]
              )
                ? pccReason
                : pccReason
                  ? "Other"
                  : ""
            }
            onValueChange={(v) => {
              if (v === "Other") onChange("pccReason", "");
              else onChange("pccReason", v);
            }}
            disabled={disabled}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select reason" />
            </SelectTrigger>
            <SelectContent>
              {PCC_REASON_OPTIONS.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {(pccReason === "" ||
            (pccReason &&
              !PCC_REASON_OPTIONS.includes(
                pccReason as (typeof PCC_REASON_OPTIONS)[number]
              ))) && (
            <Input
              className="mt-2"
              placeholder="Enter custom reason"
              value={pccReason ?? ""}
              onChange={(e) => onChange("pccReason", e.target.value)}
              disabled={disabled}
            />
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Reference number</Label>
          <Input
            value={pccReferenceNumber ?? ""}
            onChange={(e) => onChange("pccReferenceNumber", e.target.value)}
            disabled={disabled || !refsEnabled}
            className={!refsEnabled ? "opacity-50" : undefined}
          />
        </div>
        <div className="space-y-2">
          <Label>Dispatch number</Label>
          <Input
            value={pccDispatchNumber ?? ""}
            onChange={(e) => onChange("pccDispatchNumber", e.target.value)}
            disabled={disabled || !refsEnabled}
            className={!refsEnabled ? "opacity-50" : undefined}
          />
        </div>
      </div>
    </div>
  );
}
