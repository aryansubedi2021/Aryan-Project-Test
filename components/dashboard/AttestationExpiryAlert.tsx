"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import type { AttestationExpiryAlert } from "@/lib/attestation";

const urgencyStyles = {
  expired: "bg-red-50 border-red-200 text-red-800",
  red: "bg-red-50 border-red-200 text-red-800",
  amber: "bg-amber-50 border-amber-200 text-amber-900",
};

export function AttestationExpiryAlert({
  alerts,
}: {
  alerts: AttestationExpiryAlert[];
}) {
  if (alerts.length === 0) return null;

  return (
    <section className="rounded-lg border border-violet-200 bg-violet-50/50 p-4">
      <header className="flex items-center gap-2 mb-3">
        <AlertTriangle className="h-5 w-5 text-violet-600" />
        <h2 className="font-semibold text-violet-900">
          Attestation report expiry ({alerts.length})
        </h2>
      </header>
      <ul className="space-y-2">
        {alerts.map(({ candidate, fileId, filename, expiryDate, daysRemaining, urgency }) => (
          <li
            key={fileId}
            className={cn(
              "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 rounded-md border px-3 py-2 text-sm",
              urgencyStyles[urgency]
            )}
          >
            <div>
              <Link
                href={`/candidates/${candidate.id}`}
                className="font-medium hover:underline"
              >
                {candidate.name} — {candidate.passportNumber}
              </Link>
              <p className="text-xs opacity-80 mt-0.5">{filename}</p>
            </div>
            <span className="shrink-0 text-right">
              {daysRemaining < 0
                ? `Expired ${Math.abs(daysRemaining)} days ago`
                : `${daysRemaining} days left`}{" "}
              · expires {formatDate(expiryDate)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
