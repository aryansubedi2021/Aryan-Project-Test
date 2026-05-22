"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Upload, Trash2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { cn, formatDate, formatDateTime } from "@/lib/utils";
import {
  ATTESTATION_VALIDITY_DAYS,
  getAttestationValidity,
} from "@/lib/attestation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import type { AttestationFileRow } from "@/types/attestation";

type Props = {
  candidateId: string;
  attestationStatus: string;
  pccCompleted: boolean;
  hasApplicationDetails: boolean;
  files: AttestationFileRow[];
  readOnly?: boolean;
  showUploadForm?: boolean;
};

export function AttestationUpload({
  candidateId,
  attestationStatus,
  pccCompleted,
  hasApplicationDetails,
  files,
  readOnly,
  showUploadForm = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();
  const canUpload =
    (attestationStatus === "COMPLETED" || showUploadForm) &&
    pccCompleted &&
    hasApplicationDetails &&
    !readOnly;

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    const file = inputRef.current?.files?.[0];
    if (!file) {
      toast({ title: "Select a PDF file", variant: "destructive" });
      return;
    }
    if (file.type !== "application/pdf") {
      toast({ title: "Only PDF files allowed", variant: "destructive" });
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`/api/candidates/${candidateId}/attestation`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message =
          typeof data.error === "string"
            ? data.error
            : data.error?.formErrors?.[0] ?? "Upload failed";
        throw new Error(message);
      }
      if (data.emailSent) {
        toast({
          title: "Attestation report uploaded",
          description: "PDF sent to candidate email.",
        });
      } else if (data.emailError) {
        toast({
          title: "Report uploaded — email not sent",
          description: data.emailError,
          variant: "destructive",
        });
      } else {
        toast({ title: "Attestation document uploaded" });
      }
      if (inputRef.current) inputRef.current.value = "";
      queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Upload failed",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(fileId: string) {
    const res = await fetch(
      `/api/candidates/${candidateId}/attestation?fileId=${fileId}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      toast({ title: "Delete failed", variant: "destructive" });
      return;
    }
    toast({ title: "File deleted" });
    queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4 space-y-4">
        <div>
          <p className="text-sm font-medium text-emerald-900">
            Upload attestation report (PDF)
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            When status is Completed, upload the final PDF. It will be emailed to
            the candidate automatically. Report validity is{" "}
            {ATTESTATION_VALIDITY_DAYS} days from the PCC approved date saved at
            Applied.
          </p>
        </div>

        {canUpload ? (
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="upload-file">Attestation report (PDF)</Label>
              <Input
                id="upload-file"
                ref={inputRef}
                type="file"
                accept="application/pdf"
                required
              />
            </div>
            <Button type="submit" disabled={uploading}>
              <Upload className="h-4 w-4 mr-2" />
              {uploading ? "Uploading…" : "Upload and email report"}
            </Button>
          </form>
        ) : (
          <p className="text-xs text-amber-700">
            {!pccCompleted
              ? "Complete PCC status first."
              : !hasApplicationDetails
                ? "Save Applied details (reference and dispatch numbers) first."
                : attestationStatus !== "COMPLETED" && !showUploadForm
                  ? "Set attestation status to Completed to upload the PDF."
                  : "Upload is not available."}
          </p>
        )}
      </div>

      {files.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold">Uploaded attestation documents</h3>
          {files.map((f) => (
            <AttestationFileCard
              key={f.id}
              file={f}
              readOnly={readOnly}
              onDelete={() => handleDelete(f.id)}
            />
          ))}
        </div>
      ) : (
        canUpload && (
          <p className="text-sm text-muted-foreground">
            No attestation documents uploaded yet.
          </p>
        )
      )}
    </div>
  );
}

function AttestationFileCard({
  file,
  readOnly,
  onDelete,
}: {
  file: AttestationFileRow;
  readOnly?: boolean;
  onDelete: () => void;
}) {
  const validity = getAttestationValidity(file.pccApprovedDate);

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b bg-muted/30 px-4 py-3">
        <div>
          <p className="font-medium text-sm">{file.filename}</p>
          <p className="text-xs text-muted-foreground">
            Uploaded {formatDateTime(file.uploadedAt)} by {file.uploadedBy}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href={file.filepath} download target="_blank" rel="noreferrer">
              <Download className="h-4 w-4 mr-1" />
              Download
            </a>
          </Button>
          {!readOnly && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete document?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently remove {file.filename} and its PCC
                    approval details.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={onDelete}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 p-4 text-sm">
        <Detail label="PCC approved date" value={file.pccApprovedDate} isDate />
        <Detail label="Approve date" value={file.approveDate} isDate />
        <Detail label="Reference number" value={file.referenceNumber} />
        <Detail label="Dispatch number" value={file.dispatchNumber} />
      </div>

      {validity.expiryDate && (
        <div
          className={cn(
            "mx-4 mb-4 rounded-md border px-3 py-2 text-sm flex items-start gap-2",
            validity.urgency === "expired" && "border-red-200 bg-red-50 text-red-900",
            validity.urgency === "red" && "border-red-200 bg-red-50 text-red-900",
            validity.urgency === "amber" &&
              "border-amber-200 bg-amber-50 text-amber-900",
            validity.urgency === "green" &&
              "border-emerald-200 bg-emerald-50 text-emerald-900"
          )}
        >
          {validity.isValid ? (
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          )}
          <div>
            <p className="font-medium">
              Report expiry: {formatDate(validity.expiryDate)}
            </p>
            <p className="text-xs mt-0.5 opacity-90">
              {validity.isValid
                ? `${validity.daysRemaining} days remaining`
                : `Expired ${Math.abs(validity.daysRemaining!)} days ago — not valid`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({
  label,
  value,
  isDate,
}: {
  label: string;
  value: string | null;
  isDate?: boolean;
}) {
  const display = !value ? "—" : isDate ? formatDate(value) : value;
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{display}</p>
    </div>
  );
}
