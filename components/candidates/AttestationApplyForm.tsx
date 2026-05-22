"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { readApiError } from "@/lib/api-response";

type Props = {
  candidateId: string;
  disabled?: boolean;
  initial?: {
    pccApprovedDate?: string | null;
    approveDate?: string | null;
    referenceNumber?: string | null;
    dispatchNumber?: string | null;
  };
  onApplied?: () => void;
};

export function AttestationApplyForm({
  candidateId,
  disabled,
  initial,
  onApplied,
}: Props) {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    pccApprovedDate:
      initial?.pccApprovedDate?.split("T")[0] ??
      new Date().toISOString().split("T")[0],
    approveDate:
      initial?.approveDate?.split("T")[0] ??
      new Date().toISOString().split("T")[0],
    referenceNumber: initial?.referenceNumber ?? "",
    dispatchNumber: initial?.dispatchNumber ?? "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !form.pccApprovedDate ||
      !form.approveDate ||
      !form.referenceNumber.trim() ||
      !form.dispatchNumber.trim()
    ) {
      toast({
        title: "All fields are required",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/candidates/${candidateId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          _type: "status",
          attestationStatus: "APPLIED",
          pccApprovedDate: form.pccApprovedDate,
          approveDate: form.approveDate,
          referenceNumber: form.referenceNumber.trim(),
          dispatchNumber: form.dispatchNumber.trim(),
        }),
      });
      if (!res.ok) {
        throw new Error(await readApiError(res, "Failed to save application"));
      }
      toast({ title: "Attestation marked as Applied" });
      queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      onApplied?.();
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Save failed",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-blue-200 bg-blue-50/40 p-4">
      <div>
        <p className="text-sm font-medium text-blue-900">Attestation application</p>
        <p className="text-xs text-muted-foreground mt-1">
          Enter PCC approval details when status is Applied. Reference and dispatch
          numbers are required before marking Completed.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="apply-pcc-approved">PCC approved date</Label>
          <Input
            id="apply-pcc-approved"
            type="date"
            value={form.pccApprovedDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, pccApprovedDate: e.target.value }))
            }
            disabled={disabled}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="apply-approve-date">Approve date</Label>
          <Input
            id="apply-approve-date"
            type="date"
            value={form.approveDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, approveDate: e.target.value }))
            }
            disabled={disabled}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="apply-reference">Reference number</Label>
          <Input
            id="apply-reference"
            value={form.referenceNumber}
            onChange={(e) =>
              setForm((f) => ({ ...f, referenceNumber: e.target.value }))
            }
            disabled={disabled}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="apply-dispatch">Dispatch number</Label>
          <Input
            id="apply-dispatch"
            value={form.dispatchNumber}
            onChange={(e) =>
              setForm((f) => ({ ...f, dispatchNumber: e.target.value }))
            }
            disabled={disabled}
            required
          />
        </div>
      </div>
      <Button type="submit" disabled={disabled || saving}>
        {saving ? "Saving…" : "Save application details"}
      </Button>
    </form>
  );
}
