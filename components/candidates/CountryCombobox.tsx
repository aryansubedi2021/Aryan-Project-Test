"use client";

import { useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Country = { id: string; name: string };

type Props = {
  value: string;
  onChange: (countryId: string) => void;
  disabled?: boolean;
  error?: string;
};

export function CountryCombobox({ value, onChange, disabled, error }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: countries = [], isLoading } = useQuery({
    queryKey: ["countries"],
    queryFn: async () => {
      const res = await fetch("/api/countries");
      if (!res.ok) throw new Error("Failed to load countries");
      return res.json() as Promise<Country[]>;
    },
  });

  const selected = countries.find((c) => c.id === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter((c) => c.name.toLowerCase().includes(q));
  }, [countries, query]);

  function selectCountry(c: Country) {
    onChange(c.id);
    setQuery(c.name);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <Input
        value={open ? query : (selected?.name ?? query)}
        placeholder={isLoading ? "Loading countries…" : "Search country"}
        disabled={disabled || isLoading}
        onFocus={() => {
          setOpen(true);
          setQuery(selected?.name ?? "");
        }}
        onBlur={() => {
          setTimeout(() => setOpen(false), 150);
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          if (!e.target.value) onChange("");
        }}
        autoComplete="off"
      />
      {open && filtered.length > 0 && (
        <ul
          className={cn(
            "absolute z-50 mt-1 max-h-48 w-full overflow-auto rounded-md border bg-white py-1 text-sm shadow-md"
          )}
        >
          {filtered.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={cn(
                  "w-full px-3 py-2 text-left hover:bg-slate-100",
                  c.id === value && "bg-slate-50 font-medium"
                )}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectCountry(c);
                }}
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && !isLoading && filtered.length === 0 && (
        <p className="absolute z-50 mt-1 w-full rounded-md border bg-white px-3 py-2 text-xs text-muted-foreground shadow-md">
          No matching country. Add countries in Settings.
        </p>
      )}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
