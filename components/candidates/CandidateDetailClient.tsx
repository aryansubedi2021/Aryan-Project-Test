"use client";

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
import { AttestationUpload } from "@/components/candidates/AttestationUpload";
import { ExpenseTable } from "@/components/candidates/ExpenseTable";
import { AuditLogPanel } from "@/components/candidates/AuditLogPanel";
import {
  AryanStatusBadge,
  PccStatusBadge,
  AttestationStatusBadge,
} from "@/components/candidates/StatusBadge";
import { toast } from "@/components/ui/use-toast";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { CandidateInput } from "@/lib/schemas";

export function CandidateDetailClient({ id }: { id: string }) {
  const { data: session } = useSession();
  const readOnly = session?.user?.role === "VIEWER";
  const queryClient = useQueryClient();

  const { data: candidate, isLoading } = useQuery({
    queryKey: ["candidate", id],
    queryFn: async () => {
      const res = await fetch(`/api/candidates/${id}`);
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
  });

  const statusMutation = useMutation({
    mutationFn: async (payload: Record<string, string>) => {
      const res = await fetch(`/api/candidates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _type: "status", ...payload }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Update failed");
      }
      return res.json();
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
        </div>
      </div>

      <section className="rounded-lg border p-4 space-y-4">
        <h2 className="font-semibold">Master details</h2>
        <CandidateForm
          defaultValues={{
            name: candidate.name,
            mobile: candidate.mobile,
            country: candidate.country,
            fatherName: candidate.fatherName,
            motherName: candidate.motherName,
            passportNumber: candidate.passportNumber,
            passportExpiryDate: candidate.passportExpiryDate.split("T")[0],
            notes: candidate.notes ?? "",
          }}
          onSubmit={saveMaster}
          submitLabel="Save details"
          disabled={readOnly}
        />
      </section>

      <section className="rounded-lg border p-4 space-y-4">
        <h2 className="font-semibold">Statuses</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          <AryanStatusBadge status={candidate.aryanStatus} />
          <PccStatusBadge status={candidate.pccStatus} />
          <AttestationStatusBadge status={candidate.attestationStatus} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-2">
            <Label>Aryan status</Label>
            <Select
              value={candidate.aryanStatus}
              onValueChange={(v) =>
                statusMutation.mutate({ aryanStatus: v })
              }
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

          <div className="space-y-2">
            <Label>Attestation status</Label>
            <Select
              value={candidate.attestationStatus}
              onValueChange={(v) =>
                statusMutation.mutate({ attestationStatus: v })
              }
              disabled={readOnly}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="NOT_REQUIRED">Not Required</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <PccStatusField
          pccStatus={candidate.pccStatus}
          pccReason={candidate.pccReason}
          pccReferenceNumber={candidate.pccReferenceNumber}
          pccDispatchNumber={candidate.pccDispatchNumber}
          disabled={readOnly}
          onChange={(field, value) => statusMutation.mutate({ [field]: value })}
        />
      </section>

      <section className="rounded-lg border p-4 space-y-4">
        <h2 className="font-semibold">Attestation documents</h2>
        <AttestationUpload
          candidateId={id}
          attestationStatus={candidate.attestationStatus}
          files={candidate.attestationFiles}
          readOnly={readOnly}
        />
      </section>

      <section className="rounded-lg border p-4 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="font-semibold">Expenses</h2>
          <p className="text-lg font-bold">
            Total: {formatCurrency(candidate.expenseTotal)}
          </p>
        </div>
        <ExpenseTable
          candidateId={id}
          expenses={candidate.expenses}
          autoExpense={candidate.autoExpense}
          readOnly={readOnly}
        />
      </section>

      <AuditLogPanel logs={candidate.auditLogs} />
    </div>
  );
}
