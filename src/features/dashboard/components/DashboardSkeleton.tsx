import { StatStripSkeleton } from "@/components/shared/StatStrip";
import { Skeleton } from "@/components/ui/skeleton";

/** Dashboard page placeholder: title, stat strip, two panels (kit overview layout). */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-72" />
      </div>
      <StatStripSkeleton />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Skeleton className="h-80 bg-white" />
        <Skeleton className="h-80 bg-white" />
      </div>
    </div>
  );
}
