"use client";

import { useQuery } from "@tanstack/react-query";
import { FinancialSummary } from "@/components/dashboard/FinancialSummary";
import { PassportExpiryAlert } from "@/components/dashboard/PassportExpiryAlert";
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
    return <p className="text-muted-foreground">Loading dashboard…</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of candidates, finances, and alerts
        </p>
      </div>

      <PassportExpiryAlert alerts={data?.passportAlerts ?? []} />

      <FinancialSummary
        totalReceived={data?.totalReceived ?? 0}
        totalExpenses={data?.totalExpenses ?? 0}
        balance={data?.balance ?? 0}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total candidates" value={data?.statusCounts?.total ?? 0} />
        <StatCard label="Aryan completed" value={data?.statusCounts?.aryanCompleted ?? 0} />
        <StatCard label="PCC completed" value={data?.statusCounts?.pccCompleted ?? 0} />
        <StatCard
          label="Attestation completed"
          value={data?.statusCounts?.attestationCompleted ?? 0}
        />
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}
