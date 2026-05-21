"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Upload, Trash2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { formatDateTime } from "@/lib/utils";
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

type FileRow = {
  id: string;
  filename: string;
  filepath: string;
  uploadedAt: string;
  uploadedBy: string;
};

type Props = {
  candidateId: string;
  attestationStatus: string;
  files: FileRow[];
  readOnly?: boolean;
};

export function AttestationUpload({
  candidateId,
  attestationStatus,
  files,
  readOnly,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();
  const canUpload = attestationStatus === "COMPLETED" && !readOnly;

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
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
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Upload failed");
      }
      toast({ title: "PDF uploaded" });
      queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Upload failed",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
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
  }

  return (
    <div className="space-y-4">
      <div className={canUpload ? "" : "opacity-50"}>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleUpload}
          disabled={!canUpload || uploading}
        />
        <Button
          type="button"
          variant="outline"
          disabled={!canUpload || uploading}
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="h-4 w-4 mr-2" />
          {uploading ? "Uploading…" : "Upload PDF"}
        </Button>
        {!canUpload && (
          <p className="text-xs text-muted-foreground mt-2">
            Set attestation status to Completed to enable uploads.
          </p>
        )}
      </div>

      {files.length > 0 && (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Filename</th>
                <th className="px-4 py-2 text-left font-medium">Uploaded on</th>
                <th className="px-4 py-2 text-left font-medium">Uploaded by</th>
                <th className="px-4 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {files.map((f) => (
                <tr key={f.id} className="border-t">
                  <td className="px-4 py-2">{f.filename}</td>
                  <td className="px-4 py-2">{formatDateTime(f.uploadedAt)}</td>
                  <td className="px-4 py-2">{f.uploadedBy}</td>
                  <td className="px-4 py-2 text-right space-x-2">
                    <Button variant="ghost" size="sm" asChild>
                      <a href={f.filepath} download target="_blank" rel="noreferrer">
                        <Download className="h-4 w-4" />
                      </a>
                    </Button>
                    {!readOnly && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete PDF?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently remove {f.filename}.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(f.id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
