"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

type Log = {
  id: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  changedBy: string;
  changedAt: string;
};

export function AuditLogPanel({ logs }: { logs: Log[] }) {
  return (
    <Collapsible className="rounded-lg border">
      <CollapsibleTrigger className="flex w-full items-center justify-between px-4 py-3 font-medium hover:bg-muted/50">
        Audit log ({logs.length})
        <ChevronDown className="h-4 w-4" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        {logs.length === 0 ? (
          <p className="px-4 py-3 text-sm text-muted-foreground">No changes recorded yet.</p>
        ) : (
          <ul className="divide-y max-h-80 overflow-y-auto">
            {logs.map((log) => (
              <li key={log.id} className="px-4 py-3 text-sm">
                <p className="font-medium">{log.field}</p>
                <p className="text-muted-foreground">
                  {log.oldValue ?? "—"} → {log.newValue ?? "—"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {log.changedBy} · {formatDateTime(log.changedAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}
