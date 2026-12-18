import { cn } from "@/lib/utils";

/**
 * Kilo tally (kit brand primitive): `blocks` segments, the share still available lit in turmeric.
 * Visual only; the text next to it carries the numbers for screen readers.
 */
export function KgTally({ available, total, blocks = 12, className }: { available: number; total: number; blocks?: number; className?: string }) {
  const on = total > 0 ? Math.round((Math.max(0, Math.min(available, total)) / total) * blocks) : 0;
  return (
    <div className={cn("kg-tally", className)} aria-hidden>
      {Array.from({ length: blocks }, (_, i) => (
        <span key={i} className={i < on ? "on" : undefined} />
      ))}
    </div>
  );
}
