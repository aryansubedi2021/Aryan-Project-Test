"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

type Country = { id: string; name: string };

export default function SettingsPage() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  const { data: users, refetch: refetchUsers } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const { data: countries = [], refetch: refetchCountries } = useQuery({
    queryKey: ["countries"],
    queryFn: async () => {
      const res = await fetch("/api/countries");
      if (!res.ok) throw new Error("Failed");
      return res.json() as Promise<Country[]>;
    },
  });

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "OPERATOR",
  });
  const [newCountry, setNewCountry] = useState("");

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

  async function createCountry(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/countries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCountry }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      toast({
        title: err.error ?? "Failed to add country",
        variant: "destructive",
      });
      return;
    }
    toast({ title: "Country added" });
    setNewCountry("");
    refetchCountries();
  }

  async function deleteCountry(countryId: string) {
    const res = await fetch(`/api/countries/${countryId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      toast({
        title: err.error ?? "Delete failed",
        variant: "destructive",
      });
      return;
    }
    toast({ title: "Country deleted" });
    refetchCountries();
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="rounded-lg border bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-slate-500">
          Administration
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-950">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage users, countries, and access levels.
        </p>
      </div>

      <Card className="rounded-lg shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Country master</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-sm text-muted-foreground">
            Countries appear in the searchable dropdown when adding or editing
            candidates.
          </p>
          {isAdmin ? (
            <form onSubmit={createCountry} className="flex gap-2 border-b pb-6">
              <Input
                placeholder="Country name"
                value={newCountry}
                onChange={(e) => setNewCountry(e.target.value)}
                required
                className="flex-1"
              />
              <Button type="submit">Add country</Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground border-b pb-6">
              Only admins can add or remove countries.
            </p>
          )}

          <ul className="space-y-2">
            {countries.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
              >
                <span>{c.name}</span>
                {isAdmin && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete country?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Remove {c.name}? This fails if any candidate uses it.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteCountry(c.id)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </li>
            ))}
            {countries.length === 0 && (
              <p className="text-sm text-muted-foreground">No countries yet.</p>
            )}
          </ul>
        </CardContent>
      </Card>

      <Card className="rounded-lg shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">User management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {isAdmin ? (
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
          ) : (
            <p className="text-sm text-muted-foreground border-b pb-6">
              Only admins can add or remove users.
            </p>
          )}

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
                  {isAdmin && (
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
                  )}
                </li>
              )
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
