"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";
import { ROLE_LABELS } from "@/lib/constants";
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

export default function SettingsPage() {
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await fetch("/api/settings");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const { data: users, refetch: refetchUsers } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const [received, setReceived] = useState("");
  const [aryanFee, setAryanFee] = useState("");
  const [attestationFee, setAttestationFee] = useState("");

  const settingsMutation = useMutation({
    mutationFn: async (body: Record<string, number>) => {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Save failed");
    },
    onSuccess: () => {
      toast({ title: "Settings saved" });
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  useEffect(() => {
    if (settings) {
      setReceived(String(settings.received_amount));
      setAryanFee(String(settings.aryan_completed_fee));
      setAttestationFee(String(settings.attestation_completed_fee));
    }
  }, [settings]);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "OPERATOR",
  });

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    });
    if (!res.ok) {
      toast({ title: "Failed to create user", variant: "destructive" });
      return;
    }
    toast({ title: "User created" });
    setNewUser({ name: "", email: "", password: "", role: "OPERATOR" });
    refetchUsers();
  }

  async function deleteUser(userId: string) {
    const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
    if (!res.ok) {
      toast({ title: "Delete failed", variant: "destructive" });
      return;
    }
    toast({ title: "User deleted" });
    refetchUsers();
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Admin configuration</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Financial settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Global received amount (Rs.)</Label>
            <Input
              type="number"
              min="0"
              value={received || settings?.received_amount}
              onChange={(e) => setReceived(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Aryan completed fee (Rs.)</Label>
            <Input
              type="number"
              min="0"
              value={aryanFee || settings?.aryan_completed_fee}
              onChange={(e) => setAryanFee(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Attestation completed fee (Rs.)</Label>
            <Input
              type="number"
              min="0"
              value={attestationFee || settings?.attestation_completed_fee}
              onChange={(e) => setAttestationFee(e.target.value)}
            />
          </div>
          <Button
            onClick={() =>
              settingsMutation.mutate({
                received_amount: parseFloat(received || "0"),
                aryan_completed_fee: parseFloat(aryanFee || "500"),
                attestation_completed_fee: parseFloat(attestationFee || "500"),
              })
            }
          >
            Save settings
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">User management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={createUser} className="space-y-3 border-b pb-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                placeholder="Name"
                value={newUser.name}
                onChange={(e) =>
                  setNewUser({ ...newUser, name: e.target.value })
                }
                required
              />
              <Input
                type="email"
                placeholder="Email"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
                required
              />
              <Input
                type="password"
                placeholder="Password"
                value={newUser.password}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
                required
              />
              <Select
                value={newUser.role}
                onValueChange={(v) => setNewUser({ ...newUser, role: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="OPERATOR">Operator</SelectItem>
                  <SelectItem value="VIEWER">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit">Add user</Button>
          </form>

          <ul className="space-y-2">
            {(users ?? []).map(
              (u: { id: string; name: string; email: string; role: string }) => (
                <li
                  key={u.id}
                  className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                >
                  <span>
                    {u.name} ({u.email}) — {ROLE_LABELS[u.role]}
                  </span>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete user?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Remove {u.email} from the system?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteUser(u.id)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </li>
              )
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
