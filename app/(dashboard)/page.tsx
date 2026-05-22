"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileBadge, UsersRound } from "lucide-react";
import { AttestationExpiryAlert } from "@/components/dashboard/AttestationExpiryAlert";
import { PassportExpiryAlert } from "@/components/dashboard/PassportExpiryAlert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/dashboard");
      if (!res.ok) throw new Error("Failed to load dashboard");
      return res.json();
    },
  });

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading dashboard...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-slate-500">
          Operations Overview
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-950">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          A quick view of candidate progress and passport alerts.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          label="Total candidates"
          value={data?.statusCounts?.total ?? 0}
          icon={UsersRound}
        />
        <StatCard
          label="Aryan completed"
          value={data?.statusCounts?.aryanCompleted ?? 0}
          icon={CheckCircle2}
        />
        <StatCard
          label="PCC completed"
          value={data?.statusCounts?.pccCompleted ?? 0}
          icon={FileBadge}
        />
        <StatCard
          label="Attestation completed"
          value={data?.statusCounts?.attestationCompleted ?? 0}
          icon={CheckCircle2}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <PassportExpiryAlert alerts={data?.passportAlerts ?? []} />
          <AttestationExpiryAlert alerts={data?.attestationAlerts ?? []} />
        </div>

        <Card className="rounded-lg shadow-sm h-fit">
          <CardHeader>
            <CardTitle className="text-lg">Finance Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 text-sm">
              <FinanceRow label="Received" value={data?.totalReceived ?? 0} />
              <FinanceRow label="Expenses" value={data?.totalExpenses ?? 0} />
              <FinanceRow label="Balance" value={data?.balance ?? 0} strong />
            </div>
            <Button asChild className="w-full">
              <Link href="/finance">
                Open finance
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card className="rounded-lg shadow-sm">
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

function FinanceRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: number;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-b pb-2 last:border-b-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "font-bold text-slate-950" : "font-medium"}>
        Rs. {value.toLocaleString("en-IN")}
      </span>
    </div>
  );
}
