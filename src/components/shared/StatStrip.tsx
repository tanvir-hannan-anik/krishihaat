import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Tx } from "@/i18n/t";

export type Stat = { label: string; value: ReactNode; hint?: ReactNode; tone?: "default" | "good" | "warn" };

const HINT_TONE = { default: "text-muted-foreground", good: "text-paddy-700", warn: "text-turmeric-700" } as const;

/** The kit's dashboard stat strip: one white card, up to four stats split by thin dividers. */
export function StatStrip({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 divide-line rounded-lg border border-line bg-white lg:grid-cols-4 lg:divide-x",
        className,
      )}
    >
      {stats.map((s, i) => (
        <div
          key={s.label}
          className={cn("px-5 py-5 sm:px-6", i % 2 === 1 && "border-l border-line lg:border-l-0", i >= 2 && "border-t border-line lg:border-t-0")}
        >
          <dt className="text-sm text-muted-foreground"><Tx>{s.label}</Tx></dt>
          <dd className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl"><Tx>{s.value}</Tx></dd>
          {s.hint && <dd className={cn("mt-1 text-sm", HINT_TONE[s.tone ?? "default"])}><Tx>{s.hint}</Tx></dd>}
        </div>
      ))}
    </dl>
  );
}

export function StatStripSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-3 bg-white px-6 py-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-4 w-32" />
        </div>
      ))}
    </div>
  );
}
