import { KgTally } from "@/components/shared/KgTally";
import { daysUntil, formatBDT, formatKg } from "@/lib/format";
import type { Batch } from "@/types/domain";
import { D, N, T } from "@/i18n/t";

/** Key numbers under the title (P4): harvest date, minimum order, delivery charge, available / total. */
export function BatchFacts({ batch, now }: { batch: Batch; now: number }) {
  const days = daysUntil(batch.harvestDate, now);
  const facts = [
    {
      label: "Harvest date",
      value: <D value={batch.harvestDate} />,
      hint:
        days > 1 ? <T vars={{ n: days }}>{"{n} days from today"}</T> : <T>{days === 1 ? "Tomorrow" : days === 0 ? "Today" : "Harvest day has passed"}</T>,
    },
    { label: "Minimum order", value: <N>{formatKg(batch.minOrderKg)}</N>, hint: <T>Whole kilos only</T> },
    {
      label: "Delivery charge",
      value: batch.deliveryCharge === 0 ? <T>Free</T> : <N>{formatBDT(batch.deliveryCharge)}</N>,
      hint: <T>Flat, once per order</T>,
    },
    {
      label: "Available",
      value: <N>{formatKg(batch.availableKg)}</N>,
      hint: <T vars={{ kg: formatKg(batch.totalKg) }}>{"of {kg} listed"}</T>,
    },
  ];

  return (
    <div>
      <dl className="grid grid-cols-2 gap-y-5 sm:grid-cols-4 sm:divide-x sm:divide-line">
        {facts.map((f) => (
          <div key={f.label} className="pr-4 sm:px-4 sm:first:pl-0">
            <dt className="text-sm text-muted-foreground"><T>{f.label}</T></dt>
            <dd className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">{f.value}</dd>
            <dd className="text-sm text-muted-foreground">{f.hint}</dd>
          </div>
        ))}
      </dl>
      <KgTally available={batch.availableKg} total={batch.totalKg} blocks={20} className="mt-6" />
      <p className="mt-2 text-sm text-muted-foreground">
        {batch.soldKg > 0 ? (
          <T vars={{ kg: formatKg(batch.soldKg) }}>{"{kg} already reserved"}</T>
        ) : (
          <T>Nobody has reserved from this batch yet</T>
        )}
        {batch.isSoldOut && (
          <span className="text-khata-700">
            {" · "}
            <T>every kilo is reserved</T>
          </span>
        )}
      </p>
    </div>
  );
}
