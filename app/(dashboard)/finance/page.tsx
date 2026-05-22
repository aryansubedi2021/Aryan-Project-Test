"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Download,
  Plus,
  Scale,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { COMPLETED_STATUS_FEE } from "@/lib/expenses";
import { formatCurrency, formatDate } from "@/lib/utils";

type DashboardData = {
  totalReceived: number;
  totalExpenses: number;
  balance: number;
  statusCounts: {
    total: number;
    aryanCompleted: number;
    pccCompleted: number;
    attestationCompleted: number;
  };
};

type ReceivedEntry = {
  id: string;
  amount: number;
  receivedDate: string;
  notes: string | null;
  createdAt: string;
};

export default function FinancePage() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const canEdit = session?.user?.role !== "VIEWER";
  const [form, setForm] = useState({
    amount: "",
    receivedDate: new Date().toISOString().split("T")[0],
    notes: "",
  });

  const { data } = useQuery<DashboardData>({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/dashboard");
      if (!res.ok) throw new Error("Failed to load finance data");
      return res.json();
    },
  });

  const { data: receivedData, isLoading: isLoadingReceived } = useQuery<{
    entries: ReceivedEntry[];
  }>({
    queryKey: ["received-money"],
    queryFn: async () => {
      const res = await fetch("/api/finance/received");
      if (!res.ok) throw new Error("Failed to load received money");
      return res.json();
    },
  });

  const createReceivedMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/finance/received", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(form.amount || "0"),
          receivedDate: form.receivedDate,
          notes: form.notes,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Received money added" });
      setForm({
        amount: "",
        receivedDate: new Date().toISOString().split("T")[0],
        notes: "",
      });
      queryClient.invalidateQueries({ queryKey: ["received-money"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () =>
      toast({ title: "Save failed", variant: "destructive" }),
  });

  const deleteReceivedMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/finance/received/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Received money deleted" });
      queryClient.invalidateQueries({ queryKey: ["received-money"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () =>
      toast({ title: "Delete failed", variant: "destructive" }),
  });

  const entries = receivedData?.entries ?? [];
  const aryanExpense =
    (data?.statusCounts?.aryanCompleted ?? 0) * COMPLETED_STATUS_FEE;
  const attestationExpense =
    (data?.statusCounts?.attestationCompleted ?? 0) * COMPLETED_STATUS_FEE;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-lg border bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">
            Money Tracking
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-950">Finance</h1>
          <p className="text-sm text-muted-foreground">
            Track received money by date, automatic expenses, and balance.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <a href="/api/export/excel" download>
              <Download className="mr-2 h-4 w-4" />
              Excel
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href="/api/export/pdf" download>
              <Download className="mr-2 h-4 w-4" />
              PDF
            </a>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <FinanceStat
          label="Total received"
          value={formatCurrency(data?.totalReceived ?? 0)}
          icon={ArrowDownCircle}
          tone="green"
        />
        <FinanceStat
          label="Total expenses"
          value={formatCurrency(data?.totalExpenses ?? 0)}
          icon={ArrowUpCircle}
          tone="red"
        />
        <FinanceStat
          label="Balance"
          value={formatCurrency(data?.balance ?? 0)}
          icon={Scale}
          tone={(data?.balance ?? 0) < 0 ? "red" : "blue"}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="rounded-lg shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Received Money</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <form
              className="grid gap-3 rounded-md border bg-slate-50 p-4 lg:grid-cols-[1fr_1fr_auto]"
              onSubmit={(e) => {
                e.preventDefault();
                createReceivedMutation.mutate();
              }}
            >
              <div className="space-y-2">
                <Label>Amount (Rs.)</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.amount}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      amount: e.target.value,
                    }))
                  }
                  disabled={!canEdit || createReceivedMutation.isPending}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Received date</Label>
                <Input
                  type="date"
                  value={form.receivedDate}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      receivedDate: e.target.value,
                    }))
                  }
                  disabled={!canEdit || createReceivedMutation.isPending}
                  required
                />
              </div>
              <div className="flex items-end">
                <Button
                  type="submit"
                  disabled={!canEdit || createReceivedMutation.isPending}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {createReceivedMutation.isPending ? "Adding..." : "Add"}
                </Button>
              </div>
              <div className="space-y-2 lg:col-span-3">
                <Label>Notes</Label>
                <Textarea
                  value={form.notes}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      notes: e.target.value,
                    }))
                  }
                  disabled={!canEdit || createReceivedMutation.isPending}
                  rows={2}
                  placeholder="Optional payment note"
                />
              </div>
              {!canEdit && (
                <p className="text-xs text-muted-foreground lg:col-span-3">
                  Viewers can inspect received money but cannot add entries.
                </p>
              )}
            </form>

            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Notes</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    {canEdit && <th className="w-12 px-3 py-3" />}
                  </tr>
                </thead>
                <tbody>
                  {isLoadingReceived ? (
                    <tr>
                      <td
                        colSpan={canEdit ? 4 : 3}
                        className="px-4 py-8 text-center text-muted-foreground"
                      >
                        Loading received money...
                      </td>
                    </tr>
                  ) : entries.length === 0 ? (
                    <tr>
                      <td
                        colSpan={canEdit ? 4 : 3}
                        className="px-4 py-8 text-center text-muted-foreground"
                      >
                        No received money entries yet
                      </td>
                    </tr>
                  ) : (
                    entries.map((entry) => (
                      <tr key={entry.id} className="border-t">
                        <td className="px-4 py-3">
                          {formatDate(entry.receivedDate)}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {entry.notes || "-"}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-950">
                          {formatCurrency(entry.amount)}
                        </td>
                        {canEdit && (
                          <td className="px-3 py-3 text-right">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                deleteReceivedMutation.mutate(entry.id)
                              }
                              disabled={deleteReceivedMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-lg shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Automatic Expense Rule</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ExpenseLine
              label="Aryan completed"
              count={data?.statusCounts?.aryanCompleted ?? 0}
              total={aryanExpense}
            />
            <ExpenseLine
              label="Attestation completed"
              count={data?.statusCounts?.attestationCompleted ?? 0}
              total={attestationExpense}
            />
            <div className="border-t pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Total automatic expenses</span>
                <span className="text-lg font-bold text-slate-950">
                  {formatCurrency(data?.totalExpenses ?? 0)}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Rs. 500 is added for each completed Aryan and attestation
                status.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function FinanceStat({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "green" | "red" | "blue";
}) {
  const toneClass = {
    green: "bg-green-50 text-green-700",
    red: "bg-red-50 text-red-700",
    blue: "bg-blue-50 text-blue-700",
  }[tone];

  return (
    <Card className="rounded-lg shadow-sm">
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-xs font-medium uppercase text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-950">{value}</p>
        </div>
        <div className={`rounded-md p-2 ${toneClass}`}>
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}

function ExpenseLine({
  label,
  count,
  total,
}: {
  label: string;
  count: number;
  total: number;
}) {
  return (
    <div className="rounded-md border p-3">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-950">{label}</p>
          <p className="text-xs text-muted-foreground">
            {count} x Rs. {COMPLETED_STATUS_FEE}
          </p>
        </div>
        <p className="font-semibold text-slate-950">{formatCurrency(total)}</p>
      </div>
    </div>
  );
}
