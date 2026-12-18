import { KgTally } from "@/components/shared/KgTally";
import { daysUntil, formatBDT, formatDate, formatKg } from "@/lib/format";
import type { Batch } from "@/types/domain";

/** Key numbers under the title (P4): harvest date, minimum order, delivery charge, available / total. */
export function BatchFacts({ batch, now }: { batch: Batch; now: number }) {
  const days = daysUntil(batch.harvestDate, now);
  const facts = [
    {
      label: "Harvest date",
      value: formatDate(batch.harvestDate),
      hint: days > 1 ? `${days} days from today` : days === 1 ? "Tomorrow" : days === 0 ? "Today" : "Harvest day has passed",
    },
    { label: "Minimum order", value: formatKg(batch.minOrderKg), hint: `Whole kilos only` },
    {
      label: "Delivery charge",
      value: batch.deliveryCharge === 0 ? "Free" : formatBDT(batch.deliveryCharge),
      hint: "Flat, once per order",
    },
    { label: "Available", value: formatKg(batch.availableKg), hint: `of ${formatKg(batch.totalKg)} listed` },
  ];

  return (
    <div>
      <dl className="grid grid-cols-2 gap-y-5 sm:grid-cols-4 sm:divide-x sm:divide-line">
        {facts.map((f) => (
          <div key={f.label} className="pr-4 sm:px-4 sm:first:pl-0">
            <dt className="text-sm text-muted-foreground">{f.label}</dt>
            <dd className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">{f.value}</dd>
            <dd className="text-sm text-muted-foreground">{f.hint}</dd>
          </div>
        ))}
      </dl>
      <KgTally available={batch.availableKg} total={batch.totalKg} blocks={20} className="mt-6" />
      <p className="mt-2 text-sm text-muted-foreground">
        {batch.soldKg > 0 ? `${formatKg(batch.soldKg)} already reserved` : "Nobody has reserved from this batch yet"}
        {batch.isSoldOut && <span className="text-khata-700"> · every kilo is reserved</span>}
      </p>
    </div>
  );
}
