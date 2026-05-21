"use client";

import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

export function Toaster() {
  const { toasts } = useToast();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "rounded-lg border bg-white px-4 py-3 shadow-lg min-w-[280px]",
            t.variant === "destructive" && "border-red-200 bg-red-50"
          )}
        >
          {t.title && <p className="font-medium text-sm">{t.title}</p>}
          {t.description && (
            <p className="text-sm text-muted-foreground mt-1">{t.description}</p>
          )}
        </div>
      ))}
    </div>
  );
}
