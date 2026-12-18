import { formatBDT } from "@/lib/format";
import type { Batch } from "@/types/domain";
import { N, T } from "@/i18n/t";

/** Kit M3: sticky bottom bar on phones and tablets that jumps to the order panel. */
export function MobileReserveBar({ batch }: { batch: Batch }) {
  const label = batch.isOrderable ? "Reserve kilos" : batch.isSoldOut ? "Sold out" : "Not taking orders";
  return (
    <div className="sticky bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
        <p className="flex items-baseline gap-1.5">
          <span className="font-display text-2xl font-bold text-ink"><N>{formatBDT(batch.pricePerKg)}</N></span>
          <span className="text-sm text-muted-foreground"><T>per kg</T></span>
        </p>
        {batch.isOrderable ? (
          <a href="#reserve" className="inline-flex h-11 items-center rounded-lg bg-turmeric-500 px-5 font-semibold text-ink hover:bg-turmeric-600">
            <T>{label}</T>
          </a>
        ) : (
          <span className="inline-flex h-11 items-center rounded-lg bg-sunk px-5 font-semibold text-muted-foreground/70"><T>{label}</T></span>
        )}
      </div>
    </div>
  );
}
