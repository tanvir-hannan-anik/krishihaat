import Link from "next/link";
import { BatchImage } from "@/features/batches/components/BatchImage";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MoynaBatch } from "../types";
import { N, T } from "@/i18n/t";

/**
 * A batch Moyna recommends (kit 05 / M4): photo, farm, harvest day, kilos left, price, link to the batch.
 * `compact` (the 400px floating panel, kit M4): price and "View" move under the text so the title keeps its room.
 */
export function MoynaBatchCard({ batch, compact, onOpen }: { batch: MoynaBatch; compact?: boolean; onOpen?: () => void }) {
  const price = (
    <p className="font-display text-lg font-bold whitespace-nowrap text-ink">
      <N>{formatBDT(batch.pricePerKg)}</N>
      <span className="text-sm font-normal text-muted-foreground">/kg</span>
    </p>
  );
  return (
    <Link
      href={`/batches/${batch._id}`}
      onClick={onOpen}
      className="group flex items-center gap-3 rounded-lg bg-sunk/70 p-2.5 transition-colors hover:bg-paddy-50 focus-visible:outline-2 focus-visible:outline-paddy-600 sm:gap-4"
    >
      <div className={cn("relative shrink-0 self-start overflow-hidden rounded-md bg-sunk", compact ? "size-16" : "size-16 sm:size-[72px]")}>
        <BatchImage src={batch.image} alt="" sizes="72px" />
      </div>
      <div className="min-w-0 flex-1">
        <p className={cn("font-semibold text-ink", compact ? "line-clamp-2 leading-snug" : "truncate")}>{batch.title}</p>
        <p className="truncate text-sm text-muted-foreground">
          {compact ? `${batch.district}, ${formatDate(batch.harvestDate)}` : `${batch.farmName}, ${batch.district}`}
        </p>
        {compact ? (
          <div className="mt-1 flex items-center justify-between gap-2">
            {price}
            <span className="text-sm font-semibold text-paddy-700 group-hover:underline"><T>View</T></span>
          </div>
        ) : (
          <p className="mt-0.5 text-sm text-paddy-700">
            Harvest {formatDate(batch.harvestDate)}, {batch.availableKg.toLocaleString("en-IN")} kg left
          </p>
        )}
      </div>
      {!compact && (
        <div className="shrink-0 text-right">
          {price}
          <p className="mt-1 text-sm font-semibold text-paddy-700 group-hover:underline"><T>Open batch</T></p>
        </div>
      )}
    </Link>
  );
}
