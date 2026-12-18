import Link from "next/link";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Thumb } from "@/components/shared/Thumb";
import { formatBDT, formatKg } from "@/lib/format";
import type { Order } from "@/types/domain";
import { N } from "@/i18n/t";

/** Photo + batch title (links to the batch) + farm name: the first cell of every buyer order row. */
export function OrderBatchCell({ order }: { order: Order }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Thumb src={order.image} />
      <div className="min-w-0">
        <Link href={`/batches/${order.batchId}`} className="block truncate font-semibold text-ink hover:text-paddy-800 hover:underline">
          {order.batchTitle}
        </Link>
        <p className="truncate text-[13px] text-muted-foreground">{order.farmName}</p>
      </div>
    </div>
  );
}

/** Kit M5 phone card: photo + title, then "20 kg, ৳2,520" with both badges. */
export function OrderCard({ order, extra }: { order: Order; extra?: React.ReactNode }) {
  return (
    <div>
      <OrderBatchCell order={order} />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <p className="font-semibold text-ink tabular-nums">
          <N>{`${formatKg(order.quantityKg)}, ${formatBDT(order.totalAmount)}`}</N>
        </p>
        <div className="flex gap-1.5">
          <StatusBadge status={order.status} />
          <StatusBadge status={order.paymentStatus} />
        </div>
      </div>
      {extra}
    </div>
  );
}
