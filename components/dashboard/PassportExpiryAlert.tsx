"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import type { PassportAlert } from "@/lib/passport-alerts";

const urgencyStyles = {
  red: "bg-red-50 border-red-200 text-red-800",
  amber: "bg-amber-50 border-amber-200 text-amber-900",
  yellow: "bg-yellow-50 border-yellow-200 text-yellow-900",
};

export function PassportExpiryAlert({ alerts }: { alerts: PassportAlert[] }) {
  if (alerts.length === 0) return null;

  return (
    <section className="rounded-lg border border-amber-200 bg-amber-50/50 p-4 mb-6">
      <header className="flex items-center gap-2 mb-3">
        <AlertTriangle className="h-5 w-5 text-amber-600" />
        <h2 className="font-semibold text-amber-900">
          Passport expiry alerts ({alerts.length})
        </h2>
      </header>
      <ul className="space-y-2">
        {alerts.map(({ candidate, daysRemaining, urgency }) => (
          <li
            key={candidate.id}
            className={cn(
              "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 rounded-md border px-3 py-2 text-sm",
              urgencyStyles[urgency]
            )}
          >
            <Link
              href={`/candidates/${candidate.id}`}
              className="font-medium hover:underline"
            >
              {candidate.name} — {candidate.passportNumber}
            </Link>
            <span>
              {daysRemaining} days · expires{" "}
              {formatDate(candidate.passportExpiryDate)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
