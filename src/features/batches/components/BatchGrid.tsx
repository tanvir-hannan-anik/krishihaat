import { Reveal } from "@/components/shared/Reveal";
import { Skeleton } from "@/components/ui/skeleton";
import type { Batch } from "@/types/domain";
import { BatchCard } from "./BatchCard";

/** 3 / 2 / 1 columns (P1), equal-height cards, staggered entrance. */
export function BatchGrid({ batches, now, eager = 0 }: { batches: Batch[]; now: number; eager?: number }) {
  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {batches.map((b, i) => (
        <Reveal as="li" key={b._id} delay={(i % 3) * 0.06} className="relative">
          <BatchCard batch={b} now={now} priority={i < eager} />
        </Reveal>
      ))}
    </ul>
  );
}

export function BatchCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white" aria-hidden>
      <Skeleton className="aspect-[3/2] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-4 h-2 w-full" />
        <div className="flex items-end justify-between pt-6">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-10 w-28" />
        </div>
      </div>
    </div>
  );
}

export function BatchGridSkeleton({ count = 6, label = "Loading harvest batches" }: { count?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <BatchCardSkeleton key={i} />
      ))}
    </div>
  );
}
