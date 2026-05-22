"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { FileCheck2, Globe2, Plus, Search, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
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
import { toast } from "@/components/ui/use-toast";
import { readApiError, readApiJson } from "@/lib/api-response";

type CandidateRow = {
  id: string;
  name: string;
  mobile: string;
  passportNumber: string;
  country: string;
  aryanStatus: string;
  pccStatus: string;
  attestationStatus: string;
};

type CountryOption = { id: string; name: string };

type CandidatesResponse = {
  candidates: CandidateRow[];
  countries: CountryOption[];
};

export default function CandidatesPage() {
  const { data: session } = useSession();
  const role = session?.user?.role;
  const readOnly = role === "VIEWER";
  const { filters, setFilters, selectedIds, toggleSelected, clearSelected } =
    useCandidateStore();
  const queryClient = useQueryClient();

  const debouncedSearch = useDebouncedValue(filters.search, 350);

  const params = new URLSearchParams();
  if (debouncedSearch) params.set("search", debouncedSearch);
  if (filters.country) params.set("country", filters.country);
  if (filters.aryanStatus) params.set("aryanStatus", filters.aryanStatus);
  if (filters.pccStatus) params.set("pccStatus", filters.pccStatus);
  if (filters.attestationStatus)
    params.set("attestationStatus", filters.attestationStatus);

  const queryFilters = { ...filters, search: debouncedSearch };

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["candidates", queryFilters],
    queryFn: async () => {
      const res = await fetch(`/api/candidates?${params}`);
      if (!res.ok) {
        throw new Error(await readApiError(res, "Failed to load candidates"));
      }
      return readApiJson<CandidatesResponse>(res);
    },
  });

  const bulkMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const res = await fetch("/api/candidates/bulk", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error(await readApiError(res, "Bulk update failed"));
      }
      return readApiJson(res);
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

  const candidates: CandidateRow[] = data?.candidates ?? [];
  const countries: CountryOption[] = data?.countries ?? [];
  const activeFilterCount = [
    filters.search,
    filters.country,
    filters.aryanStatus,
    filters.pccStatus,
    filters.attestationStatus,
  ].filter(Boolean).length;
  const completedAryan = candidates.filter(
    (c) => c.aryanStatus === "COMPLETED"
  ).length;
  const completedAttestation = candidates.filter(
    (c) => c.attestationStatus === "COMPLETED"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-lg border bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">
            Candidate Registry
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-950">
            Candidates
          </h1>
          <p className="text-sm text-muted-foreground">
            Search, filter, and update active candidate records.
          </p>
        </div>
        {!readOnly && (
          <Button asChild className="sm:self-start">
            <Link href="/candidates/new">
              <Plus className="h-4 w-4 mr-2" />
              Add candidate
            </Link>
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard
          label="Total records"
          value={candidates.length}
          icon={UsersRound}
        />
        <MetricCard label="Countries" value={countries.length} icon={Globe2} />
        <MetricCard
          label="Aryan completed"
          value={completedAryan}
          icon={FileCheck2}
        />
        <MetricCard
          label="Attestation completed"
          value={completedAttestation}
          icon={FileCheck2}
        />
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Filters</h2>
            <p className="text-xs text-muted-foreground">
              {activeFilterCount} active filter
              {activeFilterCount === 1 ? "" : "s"}
            </p>
          </div>
          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setFilters({
                  search: "",
                  country: "",
                  aryanStatus: "",
                  pccStatus: "",
                  attestationStatus: "",
                })
              }
            >
              Clear
            </Button>
          )}
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search name, mobile, email, passport..."
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
              className="pl-9"
            />
          </div>
          <FilterSelect
            value={filters.country}
            onChange={(v) => setFilters({ country: v })}
            placeholder="Country"
            options={countries.map((c) => ({ value: c.id, label: c.name }))}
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
              { value: "APPLIED", label: "Applied" },
              { value: "PENDING", label: "Pending" },
              { value: "NOT_REQUIRED", label: "Not Required" },
            ]}
          />
        </div>
      </div>

      {!readOnly && selectedIds.length > 0 && (
        <BulkBar
          count={selectedIds.length}
          onAryan={(status) =>
            bulkMutation.mutate({
              candidateIds: selectedIds,
              aryanStatus: status,
            })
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
        <p className="text-sm text-muted-foreground">Loading candidates...</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-xs uppercase text-slate-500">
              <tr>
                {!readOnly && <th className="w-10 px-3 py-3" />}
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Mobile</th>
                <th className="px-4 py-3 text-left">Passport No.</th>
                <th className="px-4 py-3 text-left">Country</th>
                <th className="px-4 py-3 text-left">Aryan</th>
                <th className="px-4 py-3 text-left">PCC</th>
                <th className="px-4 py-3 text-left">Attestation</th>
              </tr>
            </thead>
            <tbody>
              {candidates.length === 0 ? (
                <tr>
                  <td
                    colSpan={readOnly ? 7 : 8}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    No candidates found
                  </td>
                </tr>
              ) : (
                candidates.map((c) => (
                  <tr key={c.id} className="border-t hover:bg-muted/30">
                    {!readOnly && (
                      <td className="px-3 py-3">
                        <Checkbox
                          checked={selectedIds.includes(c.id)}
                          onCheckedChange={() => toggleSelected(c.id)}
                        />
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <Link
                        href={`/candidates/${c.id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{c.mobile}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {c.passportNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{c.country}</td>
                    <td className="px-4 py-3">
                      <AryanStatusBadge status={c.aryanStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <PccStatusBadge status={c.pccStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <AttestationStatusBadge status={c.attestationStatus} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card className="rounded-lg border-slate-200 shadow-sm">
      <CardContent className="flex items-center justify-between p-4">
        <div>
          <p className="text-xs font-medium uppercase text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-950">{value}</p>
        </div>
        <div className="rounded-md bg-blue-50 p-2 text-blue-700">
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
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
        Aryan to Completed
      </Button>
      <Button size="sm" variant="outline" onClick={() => onAryan("PENDING")}>
        Aryan to Pending
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => onAttestation("COMPLETED")}
      >
        Attestation to Completed
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => onAttestation("PENDING")}
      >
        Attestation to Pending
      </Button>
    </div>
  );
}
