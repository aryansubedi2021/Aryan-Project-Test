"use client";

import { useRouter } from "next/navigation";
import { CandidateForm } from "@/components/candidates/CandidateForm";
import { toast } from "@/components/ui/use-toast";
import type { CandidateInput } from "@/lib/schemas";

export default function NewCandidatePage() {
  const router = useRouter();

  async function onSubmit(data: CandidateInput) {
    const res = await fetch("/api/candidates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      toast({
        title: err.error ?? "Failed to create candidate",
        variant: "destructive",
      });
      return;
    }
    const candidate = await res.json();
    toast({ title: "Candidate created" });
    router.push(`/candidates/${candidate.id}`);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Add candidate</h1>
        <p className="text-muted-foreground">Enter master record details</p>
      </div>
      <CandidateForm onSubmit={onSubmit} submitLabel="Create candidate" />
    </div>
  );
}
