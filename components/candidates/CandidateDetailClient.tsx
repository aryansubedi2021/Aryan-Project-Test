"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CandidateForm } from "@/components/candidates/CandidateForm";
import { PccStatusField } from "@/components/candidates/PccStatusField";
import { AttestationApplyForm } from "@/components/candidates/AttestationApplyForm";
import { AttestationUpload } from "@/components/candidates/AttestationUpload";
import { AuditLogPanel } from "@/components/candidates/AuditLogPanel";
import {
  AryanStatusBadge,
  PccStatusBadge,
  AttestationStatusBadge,
} from "@/components/candidates/StatusBadge";
import { toast } from "@/components/ui/use-toast";
import { formatDate } from "@/lib/utils";
import { getAttestationValidity } from "@/lib/attestation";
import { readApiError, readApiJson } from "@/lib/api-response";
import type { CandidateInput } from "@/lib/schemas";
import type { AttestationFileRow } from "@/types/attestation";

type CandidateDetail = {
  name: string;
  mobile: string;
  email: string;
  emailPassword: string;
  countryId: string;
  country: { id: string; name: string };
  passportNumber: string;
  passportExpiryDate: string;
  notes: string | null;
  aryanStatus: string;
  pccStatus: "COMPLETED" | "PENDING" | "HOLD" | "INCOMPLETE_DOCUMENT";
  pccReason: string | null;
  attestationStatus: string;
  pccApprovedDate: string | null;
  attestationApproveDate: string | null;
  pccReferenceNumber: string | null;
  pccDispatchNumber: string | null;
  attestationFiles: AttestationFileRow[];
  auditLogs: Array<{
    id: string;
    field: string;
    oldValue: string | null;
    newValue: string | null;
    changedBy: string;
    changedAt: string;
  }>;
};

export function CandidateDetailClient({ id }: { id: string }) {
  const { data: session } = useSession();
  const readOnly = session?.user?.role === "VIEWER";
  const queryClient = useQueryClient();

  const { data: candidate, isLoading } = useQuery({
    queryKey: ["candidate", id],
    queryFn: async () => {
      const res = await fetch(`/api/candidates/${id}`);
      if (!res.ok) {
        throw new Error(await readApiError(res, "Not found"));
      }
      return readApiJson<CandidateDetail>(res);
    },
  });

  const [pendingAttestationApplied, setPendingAttestationApplied] =
    useState(false);
  const [pendingAttestationComplete, setPendingAttestationComplete] =
    useState(false);

  useEffect(() => {
    if (candidate?.attestationStatus === "APPLIED") {
      setPendingAttestationApplied(false);
    }
    if (candidate?.attestationStatus === "COMPLETED") {
      setPendingAttestationComplete(false);
    }
  }, [candidate?.attestationStatus]);

  const statusMutation = useMutation({
    mutationFn: async (payload: Record<string, string>) => {
      const res = await fetch(`/api/candidates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _type: "status", ...payload }),
      });
      if (!res.ok) {
        throw new Error(await readApiError(res, "Update failed"));
      }
      return readApiJson<CandidateDetail>(res);
    },
    onSuccess: () => {
      toast({ title: "Status updated" });
      queryClient.invalidateQueries({ queryKey: ["candidate", id] });
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e: Error) =>
      toast({ title: e.message, variant: "destructive" }),
  });

  async function saveMaster(data: CandidateInput) {
    const res = await fetch(`/api/candidates/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      toast({ title: "Save failed", variant: "destructive" });
      return;
    }
    toast({ title: "Candidate updated" });
    queryClient.invalidateQueries({ queryKey: ["candidate", id] });
  }

  if (isLoading) return <p>Loading…</p>;
  if (!candidate) return <p>Candidate not found</p>;

  const pccCompleted = candidate.pccStatus === "COMPLETED";
  const attestationApplied = candidate.attestationStatus === "APPLIED";
  const attestationCompleted = candidate.attestationStatus === "COMPLETED";
  const hasApplicationDetails = Boolean(
    candidate.pccReferenceNumber?.trim() &&
      candidate.pccDispatchNumber?.trim() &&
      candidate.pccApprovedDate
  );
  const showAttestationSection =
    attestationApplied ||
    attestationCompleted ||
    pendingAttestationApplied ||
    pendingAttestationComplete;
  const latestFile = candidate.attestationFiles?.[0];
  const attestationValidity = getAttestationValidity(
    latestFile?.pccApprovedDate ?? candidate.pccApprovedDate
  );

  function handleAttestationChange(value: string) {
    if (!pccCompleted) {
      toast({
        title: "Complete PCC first",
        description:
          "Attestation status can only be changed after PCC is completed.",
        variant: "destructive",
      });
      return;
    }

    if (value === "APPLIED") {
      setPendingAttestationApplied(true);
      setPendingAttestationComplete(false);
      return;
    }

    if (value === "COMPLETED") {
      if (!hasApplicationDetails && !attestationApplied) {
        toast({
          title: "Complete Applied first",
          description:
            "Save reference and dispatch numbers under Applied before marking Completed.",
          variant: "destructive",
        });
        return;
      }
      setPendingAttestationApplied(false);
      setPendingAttestationComplete(true);
      statusMutation.mutate({ attestationStatus: value });
      return;
    }

    setPendingAttestationApplied(false);
    setPendingAttestationComplete(false);
    statusMutation.mutate({ attestationStatus: value });
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/candidates">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{candidate.name}</h1>
          <p className="text-muted-foreground">
            Passport {candidate.passportNumber} · expires{" "}
            {formatDate(candidate.passportExpiryDate)}
          </p>
          {attestationCompleted && attestationValidity.expiryDate && (
            <p className="text-sm mt-1">
              Latest attestation report expires{" "}
              <span className="font-medium">
                {formatDate(attestationValidity.expiryDate)}
              </span>
              {attestationValidity.daysRemaining !== null && (
                <>
                  {" "}
                  ·{" "}
                  {attestationValidity.isValid
                    ? `${attestationValidity.daysRemaining} days left`
                    : "no longer valid"}
                </>
              )}
            </p>
          )}
        </div>
      </div>

      <section className="rounded-lg border p-4 space-y-4">
        <h2 className="font-semibold">Master details</h2>
        <CandidateForm
          defaultValues={{
            name: candidate.name,
            mobile: candidate.mobile,
            email: candidate.email,
            emailPassword: candidate.emailPassword,
            countryId: candidate.countryId,
            passportNumber: candidate.passportNumber,
            passportExpiryDate: candidate.passportExpiryDate.split("T")[0],
            notes: candidate.notes ?? "",
          }}
          onSubmit={saveMaster}
          submitLabel="Save details"
          disabled={readOnly}
        />
      </section>

      <section className="rounded-lg border p-4 space-y-6">
        <div>
          <h2 className="font-semibold">Statuses</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Update in order: Aryan → PCC → Attestation (after PCC is completed).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <AryanStatusBadge status={candidate.aryanStatus} />
          <PccStatusBadge status={candidate.pccStatus} />
          <AttestationStatusBadge status={candidate.attestationStatus} />
        </div>

        <div className="space-y-4 rounded-lg border bg-slate-50/50 p-4">
          <p className="text-xs font-semibold uppercase text-muted-foreground">
            1. Aryan status
          </p>
          <div className="space-y-2">
            <Label>Aryan status</Label>
            <Select
              value={candidate.aryanStatus}
              onValueChange={(v) => statusMutation.mutate({ aryanStatus: v })}
              disabled={readOnly}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <PccStatusField
          pccStatus={candidate.pccStatus}
          pccReason={candidate.pccReason}
          disabled={readOnly}
          onChange={(field, value) => statusMutation.mutate({ [field]: value })}
        />

        <div className="space-y-4 rounded-lg border bg-slate-50/50 p-4">
          <p className="text-xs font-semibold uppercase text-muted-foreground">
            3. Attestation status
          </p>
          <div className="space-y-2">
            <Label>Attestation status</Label>
            <Select
              value={
                pendingAttestationApplied &&
                candidate.attestationStatus !== "APPLIED"
                  ? "APPLIED"
                  : pendingAttestationComplete &&
                      candidate.attestationStatus !== "COMPLETED"
                    ? "COMPLETED"
                    : candidate.attestationStatus
              }
              onValueChange={handleAttestationChange}
              disabled={readOnly || !pccCompleted}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="NOT_REQUIRED">Not Required</SelectItem>
                <SelectItem value="APPLIED">Applied</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
              </SelectContent>
            </Select>
            {!pccCompleted && (
              <p className="text-xs text-amber-700">
                Complete PCC status first to enable attestation updates.
              </p>
            )}
          </div>
        </div>
      </section>

      {showAttestationSection && (
        <section className="rounded-lg border p-4 space-y-4">
          <div>
            <h2 className="font-semibold">Attestation documents</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Step 1: Applied — enter reference and dispatch numbers. Step 2:
              Completed — upload the PDF; it is emailed to the candidate.
            </p>
          </div>

          {(attestationApplied || pendingAttestationApplied) && (
            <AttestationApplyForm
              candidateId={id}
              disabled={readOnly}
              initial={{
                pccApprovedDate: candidate.pccApprovedDate,
                approveDate: candidate.attestationApproveDate,
                referenceNumber: candidate.pccReferenceNumber,
                dispatchNumber: candidate.pccDispatchNumber,
              }}
              onApplied={() => setPendingAttestationApplied(false)}
            />
          )}

          {hasApplicationDetails && attestationApplied && !attestationCompleted && (
            <div className="rounded-md border bg-slate-50 px-4 py-3 text-sm text-slate-700">
              Application saved. Set status to <strong>Completed</strong> and
              upload the PDF report below.
            </div>
          )}

          <AttestationUpload
            candidateId={id}
            attestationStatus={candidate.attestationStatus}
            pccCompleted={pccCompleted}
            hasApplicationDetails={hasApplicationDetails}
            files={candidate.attestationFiles ?? []}
            readOnly={readOnly}
            showUploadForm={pendingAttestationComplete}
          />
        </section>
      )}

      <AuditLogPanel logs={candidate.auditLogs} />
    </div>
  );
}
