"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Users,
  Settings,
  FileSpreadsheet,
  LogOut,
  WalletCards,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/lib/constants";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/candidates", label: "Candidates", icon: Users },
  { href: "/finance", label: "Finance", icon: WalletCards },
  { href: "/reports", label: "Reports", icon: FileSpreadsheet },
  { href: "/settings", label: "Settings", icon: Settings, adminOnly: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role;

  return (
    <aside className="w-64 border-r bg-white min-h-screen flex flex-col">
      <div className="p-6 border-b">
        <h1 className="font-bold text-lg text-slate-900">Aryan Tracker</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Candidate operations
        </p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {links
          .filter((l) => !l.adminOnly || role === "ADMIN")
          .map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                pathname === href || (href !== "/" && pathname.startsWith(href))
                  ? "bg-primary text-primary-foreground"
                  : "text-slate-600 hover:bg-slate-200"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
      </nav>
      <div className="p-4 border-t space-y-2">
        <p className="text-xs text-muted-foreground truncate">
          {session?.user?.email}
        </p>
        <p className="text-xs font-medium">
          {role ? ROLE_LABELS[role] : ""}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
