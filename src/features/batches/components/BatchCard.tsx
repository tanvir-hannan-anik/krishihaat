import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { KgTally } from "@/components/shared/KgTally";
import { Stamp } from "@/components/shared/Stamp";
import { daysUntil, formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Batch } from "@/types/domain";
import { BatchImage } from "./BatchImage";

/** "161 days to harvest" / "Harvest tomorrow" / "Harvest day passed". */
export function harvestCountdown(harvestDate: string, now: number) {
  const days = daysUntil(harvestDate, now);
  if (days <= 0) return "Harvest day passed";
  if (days === 1) return "Harvest tomorrow";
  return `${days} days to harvest`;
}

/**
 * The kit batch card (Home, /batches, related batches). Equal height in any grid (UI6): fixed
 * image ratio, flex column, price row pinned to the bottom. Sold out: SOLD OUT stamp, red note
 * and a disabled button (P2). `now` comes from the page so a render is pure.
 */
export function BatchCard({ batch, now, priority }: { batch: Batch; now: number; priority?: boolean }) {
  const soldOut = batch.isSoldOut;
  const href = `/batches/${batch._id}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition duration-200 hover:-translate-y-1 hover:shadow-lift focus-within:shadow-lift">
      <div className="relative aspect-[3/2] overflow-hidden bg-sunk">
        <BatchImage
          src={batch.image}
          alt={batch.title}
          priority={priority}
          className={cn("transition duration-500 group-hover:scale-[1.03]", soldOut && "opacity-60 grayscale-[35%]")}
        />
        {!soldOut && (
          <span className="absolute top-3 left-3 rounded-md bg-paddy-950/85 px-2.5 py-1 text-xs font-semibold text-white">
            {harvestCountdown(batch.harvestDate, now)}
          </span>
        )}
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Stamp className="text-2xl">Sold out</Stamp>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-muted-foreground">
          {batch.category} · {batch.cropName}
        </p>
        <h3 className="mt-1 line-clamp-2 text-xl leading-snug text-ink">
          <Link href={href} className="outline-none after:absolute after:inset-0 focus-visible:underline">
            {batch.title}
          </Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink">
          <span className="truncate">{batch.farmName}</span>
          <ShieldCheck className="size-4 shrink-0 text-paddy-600" aria-label="Verified farmer group" />
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {batch.district}, harvest {formatDate(batch.harvestDate)}
        </p>

        <KgTally available={batch.availableKg} total={batch.totalKg} className="mt-4" />
        <p className={cn("mt-2 text-sm", soldOut ? "text-khata-700" : "text-muted-foreground")}>
          {soldOut
            ? "Every kilo is reserved"
            : `${batch.availableKg.toLocaleString("en-IN")} of ${batch.totalKg.toLocaleString("en-IN")} kg left`}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-6">
          <p className="flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-bold tracking-tight text-ink">{formatBDT(batch.pricePerKg)}</span>
            <span className="text-sm text-muted-foreground">per kg</span>
          </p>
          {soldOut ? (
            <span
              aria-disabled="true"
              className="relative z-10 inline-flex h-10 items-center rounded-lg bg-sunk px-4 text-sm font-semibold text-muted-foreground/70"
            >
              Sold out
            </span>
          ) : (
            <Link
              href={href}
              tabIndex={-1}
              className="relative z-10 inline-flex h-10 items-center rounded-lg border border-paddy-800 bg-white px-4 text-sm font-semibold text-paddy-800 transition-colors hover:bg-paddy-50"
            >
              View details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
