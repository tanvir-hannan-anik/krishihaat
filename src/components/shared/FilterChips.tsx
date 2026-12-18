"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";
import { Tx, useT } from "@/i18n/t";

export type Chip = { value: string; label: string; count?: number };

/**
 * Kit filter pills (My orders, My batches, Users…): "All 12 · Confirmed 2 …". The choice lives in
 * the URL (`?status=`), so reload and Back keep it. The first chip is the "no filter" value.
 */
export function FilterChips({ chips, param = "status", label }: { chips: Chip[]; param?: string; label: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();
  const { t } = useT();
  const current = params.get(param) ?? chips[0]?.value ?? "";

  const select = (value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value === chips[0]?.value) next.delete(param);
    else next.set(param, value);
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  return (
    <div role="group" aria-label={t(label)} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {chips.map((chip) => {
        const active = chip.value === current;
        return (
          <button
            key={chip.value}
            type="button"
            aria-pressed={active}
            onClick={() => select(chip.value)}
            className={cn(
              "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm transition-colors",
              active ? "border-paddy-800 bg-paddy-800 font-semibold text-white" : "border-line bg-white text-ink hover:border-paddy-300 hover:bg-paddy-50",
            )}
          >
            <Tx>{chip.label}</Tx>
            {chip.count !== undefined && <span className={cn("text-xs", active ? "text-white/75" : "text-muted-foreground")}><Tx>{chip.count}</Tx></span>}
          </button>
        );
      })}
    </div>
  );
}

/** Reads the active chip value (falls back to the first chip when the URL holds an unknown value). */
export function useChipValue(chips: readonly Chip[], param = "status") {
  const value = useSearchParams().get(param);
  return chips.some((c) => c.value === value) ? value! : (chips[0]?.value ?? "");
}
