import Link from "next/link";
import { KgTally } from "@/components/shared/KgTally";
import { Skeleton } from "@/components/ui/skeleton";
import { getBatches, requestTime } from "@/features/batches/api.server";
import { daysUntil, formatKg } from "@/lib/format";
import { N, Place, T } from "@/i18n/t";

const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "Asia/Dhaka" });

/** Kit "Closing soon" khata list: the three orderable batches with the nearest harvest day. */
export async function ClosingSoon() {
  const { batches } = await getBatches({ sort: "harvest-asc", available: true, limit: 6 });
  const now = await requestTime();
  const soon = batches.filter((b) => b.isOrderable).slice(0, 3);

  return (
    <section className="khata pt-4 pr-5 pb-4 shadow-lift" aria-labelledby="closing-soon">
      <div className="flex items-baseline justify-between">
        <h2 id="closing-soon" className="text-xl text-ink">
          <T>Closing soon</T>
        </h2>
        <span className="text-sm text-khata-700">{monthLabel.format(now)}</span>
      </div>
      {soon.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground"><T>No batch closes soon. New harvests are listed every week.</T></p>
      ) : (
        <ol className="mt-3 divide-y divide-line/70">
          {soon.map((b, i) => {
            const days = daysUntil(b.harvestDate, now);
            return (
              <li key={b._id} className="relative py-3">
                <span className="absolute top-3 -left-9 text-sm text-muted-foreground" aria-hidden>
                  <N>{i + 1}</N>
                </span>
                <div className="flex items-baseline justify-between gap-3">
                  <Link href={`/batches/${b._id}`} className="min-w-0 truncate font-semibold text-ink hover:underline">
                    {b.cropName} <span className="font-normal text-muted-foreground"><Place>{b.district}</Place></span>
                  </Link>
                  <span className="shrink-0 text-sm font-semibold text-paddy-700">{days <= 1 ? <T>Tomorrow</T> : <T vars={{ n: days }}>{"{n} days"}</T>}</span>
                </div>
                <KgTally available={b.availableKg} total={b.totalKg} blocks={10} className="mt-2 max-w-40" />
                <p className="mt-1 text-right text-xs text-muted-foreground"><T vars={{ kg: formatKg(b.availableKg) }}>{"{kg} left"}</T></p>
              </li>
            );
          })}
        </ol>
      )}
      <Link href="/batches?sort=harvest-asc" className="mt-2 inline-block text-sm font-semibold text-paddy-800 underline-offset-4 hover:underline">
        <T>See every batch by harvest date</T>
      </Link>
    </section>
  );
}

export function ClosingSoonSkeleton() {
  return (
    <div className="khata space-y-4 pt-4 pr-5 pb-5 shadow-lift" aria-hidden>
      <Skeleton className="h-6 w-32" />
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}
