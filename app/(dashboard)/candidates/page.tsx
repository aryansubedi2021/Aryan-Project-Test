"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AryanStatusBadge,
  PccStatusBadge,
  AttestationStatusBadge,
} from "@/components/candidates/StatusBadge";
import { useCandidateStore } from "@/store/candidate-store";
import { formatCurrency } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

export default function CandidatesPage() {
  const { data: session } = useSession();
  const role = session?.user?.role;
  const readOnly = role === "VIEWER";
  const { filters, setFilters, selectedIds, toggleSelected, clearSelected } =
    useCandidateStore();
  const queryClient = useQueryClient();

  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.country) params.set("country", filters.country);
  if (filters.aryanStatus) params.set("aryanStatus", filters.aryanStatus);
  if (filters.pccStatus) params.set("pccStatus", filters.pccStatus);
  if (filters.attestationStatus)
    params.set("attestationStatus", filters.attestationStatus);

  const { data, isLoading } = useQuery({
    queryKey: ["candidates", filters],
    queryFn: async () => {
      const res = await fetch(`/api/candidates?${params}`);
      if (!res.ok) throw new Error("Failed to load");
      return res.json();
    },
  });

  const bulkMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const res = await fetch("/api/candidates/bulk", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Bulk update failed");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Bulk update complete" });
      clearSelected();
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () =>
      toast({ title: "Bulk update failed", variant: "destructive" }),
  });

  const candidates = data?.candidates ?? [];
  const countries: string[] = data?.countries ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Candidates</h1>
          <p className="text-muted-foreground">{candidates.length} records</p>
        </div>
        {!readOnly && (
          <Button asChild>
            <Link href="/candidates/new">
              <Plus className="h-4 w-4 mr-2" />
              Add candidate
            </Link>
          </Button>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
        <Input
          placeholder="Search name, mobile, passport…"
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          className="lg:col-span-2"
        />
        <FilterSelect
          value={filters.country}
          onChange={(v) => setFilters({ country: v })}
          placeholder="Country"
          options={countries.map((c) => ({ value: c, label: c }))}
        />
        <FilterSelect
          value={filters.aryanStatus}
          onChange={(v) => setFilters({ aryanStatus: v })}
          placeholder="Aryan"
          options={[
            { value: "COMPLETED", label: "Completed" },
            { value: "PENDING", label: "Pending" },
          ]}
        />
        <FilterSelect
          value={filters.pccStatus}
          onChange={(v) => setFilters({ pccStatus: v })}
          placeholder="PCC"
          options={[
            { value: "COMPLETED", label: "Completed" },
            { value: "PENDING", label: "Pending" },
            { value: "HOLD", label: "Hold" },
            { value: "INCOMPLETE_DOCUMENT", label: "Incomplete Doc" },
          ]}
        />
        <FilterSelect
          value={filters.attestationStatus}
          onChange={(v) => setFilters({ attestationStatus: v })}
          placeholder="Attestation"
          options={[
            { value: "COMPLETED", label: "Completed" },
            { value: "PENDING", label: "Pending" },
            { value: "NOT_REQUIRED", label: "Not Required" },
          ]}
        />
      </div>

      {!readOnly && selectedIds.length > 0 && (
        <BulkBar
          count={selectedIds.length}
          onAryan={(status) =>
            bulkMutation.mutate({ candidateIds: selectedIds, aryanStatus: status })
          }
          onAttestation={(status) =>
            bulkMutation.mutate({
              candidateIds: selectedIds,
              attestationStatus: status,
            })
          }
        />
      )}

      {isLoading ? (
        <p>Loading…</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                {!readOnly && <th className="w-10 px-3 py-2" />}
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Mobile</th>
                <th className="px-4 py-2 text-left">Country</th>
                <th className="px-4 py-2 text-left">Aryan</th>
                <th className="px-4 py-2 text-left">PCC</th>
                <th className="px-4 py-2 text-left">Attestation</th>
                <th className="px-4 py-2 text-right">Expenses</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map(
                (c: {
                  id: string;
                  name: string;
                  mobile: string;
                  country: string;
                  aryanStatus: string;
                  pccStatus: string;
                  attestationStatus: string;
                  expenseTotal: number;
                }) => (
                  <tr key={c.id} className="border-t hover:bg-muted/30">
                    {!readOnly && (
                      <td className="px-3 py-2">
                        <Checkbox
                          checked={selectedIds.includes(c.id)}
                          onCheckedChange={() => toggleSelected(c.id)}
                        />
                      </td>
                    )}
                    <td className="px-4 py-2">
                      <Link
                        href={`/candidates/${c.id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-4 py-2">{c.mobile}</td>
                    <td className="px-4 py-2">{c.country}</td>
                    <td className="px-4 py-2">
                      <AryanStatusBadge status={c.aryanStatus} />
                    </td>
                    <td className="px-4 py-2">
                      <PccStatusBadge status={c.pccStatus} />
                    </td>
                    <td className="px-4 py-2">
                      <AttestationStatusBadge status={c.attestationStatus} />
                    </td>
                    <td className="px-4 py-2 text-right">
                      {formatCurrency(c.expenseTotal)}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: { value: string; label: string }[];
}) {
  return (
    <Select
      value={value || "all"}
      onValueChange={(v) => onChange(v === "all" ? "" : v)}
    >
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All {placeholder}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function BulkBar({
  count,
  onAryan,
  onAttestation,
}: {
  count: number;
  onAryan: (s: "COMPLETED" | "PENDING") => void;
  onAttestation: (s: "COMPLETED" | "PENDING" | "NOT_REQUIRED") => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-blue-50 px-4 py-3">
      <span className="text-sm font-medium">{count} selected</span>
      <Button size="sm" variant="outline" onClick={() => onAryan("COMPLETED")}>
        Aryan → Completed
      </Button>
      <Button size="sm" variant="outline" onClick={() => onAryan("PENDING")}>
        Aryan → Pending
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => onAttestation("COMPLETED")}
      >
        Attestation → Completed
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => onAttestation("PENDING")}
      >
        Attestation → Pending
      </Button>
    </div>
  );
}
