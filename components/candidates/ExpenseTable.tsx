"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { formatCurrency, formatDate } from "@/lib/utils";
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

type Expense = {
  id: string;
  particulars: string;
  rate: string | number;
  quantity: number;
  total: string | number;
  expenseDate: string;
};

type Props = {
  candidateId: string;
  expenses: Expense[];
  autoExpense: number;
  readOnly?: boolean;
};

export function ExpenseTable({
  candidateId,
  expenses,
  autoExpense,
  readOnly,
}: Props) {
  const queryClient = useQueryClient();
  const [particulars, setParticulars] = useState("");
  const [rate, setRate] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const computedTotal =
    (parseFloat(rate) || 0) * (parseInt(quantity, 10) || 0);

  async function addExpense(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/candidates/${candidateId}/expenses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ particulars, rate, quantity, expenseDate }),
    });
    if (!res.ok) {
      toast({ title: "Failed to add expense", variant: "destructive" });
      return;
    }
    toast({ title: "Expense added" });
    setParticulars("");
    setRate("");
    setQuantity("1");
    queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  }

  async function deleteExpense(id: string) {
    const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast({ title: "Delete failed", variant: "destructive" });
      return;
    }
    toast({ title: "Expense deleted" });
    queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md bg-slate-50 border px-4 py-3">
        <p className="text-sm text-muted-foreground">Auto expenses (from status rules)</p>
        <p className="text-lg font-semibold">{formatCurrency(autoExpense)}</p>
      </div>

      {!readOnly && (
        <form onSubmit={addExpense} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end border rounded-lg p-4">
          <div className="space-y-1 sm:col-span-2">
            <Label>Particulars</Label>
            <Input value={particulars} onChange={(e) => setParticulars(e.target.value)} required />
          </div>
          <div className="space-y-1">
            <Label>Rate (Rs.)</Label>
            <Input type="number" min="0" step="0.01" value={rate} onChange={(e) => setRate(e.target.value)} required />
          </div>
          <div className="space-y-1">
            <Label>Quantity</Label>
            <Input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
          </div>
          <div className="space-y-1">
            <Label>Total</Label>
            <Input value={computedTotal} readOnly className="bg-muted" />
          </div>
          <div className="space-y-1">
            <Label>Expense date</Label>
            <Input type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} />
          </div>
          <Button type="submit" className="sm:col-span-2 lg:col-span-1">Add expense</Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-4 py-2 text-left">Particulars</th>
              <th className="px-4 py-2 text-right">Rate</th>
              <th className="px-4 py-2 text-right">Qty</th>
              <th className="px-4 py-2 text-right">Total</th>
              <th className="px-4 py-2 text-left">Date</th>
              {!readOnly && <th className="px-4 py-2" />}
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.id} className="border-t">
                <td className="px-4 py-2">{e.particulars}</td>
                <td className="px-4 py-2 text-right">{formatCurrency(Number(e.rate))}</td>
                <td className="px-4 py-2 text-right">{e.quantity}</td>
                <td className="px-4 py-2 text-right">{formatCurrency(Number(e.total))}</td>
                <td className="px-4 py-2">{formatDate(e.expenseDate)}</td>
                {!readOnly && (
                  <td className="px-4 py-2 text-right">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete expense?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Remove {e.particulars}?
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteExpense(e.id)}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </td>
                )}
              </tr>
            ))}
            {expenses.length === 0 && (
              <tr>
                <td colSpan={readOnly ? 5 : 6} className="px-4 py-6 text-center text-muted-foreground">
                  No additional expenses
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
