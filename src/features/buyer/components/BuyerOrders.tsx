"use client";

import Link from "next/link";
import { DataTable, TableSkeleton } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterChips, useChipValue } from "@/components/shared/FilterChips";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { useMyOrders } from "@/features/orders/api";
import { formatBDT, formatDate, formatKg } from "@/lib/format";
import { ORDER_FILTERS } from "../stats";
import { OrderBatchCell, OrderCard } from "./OrderBits";

/** /dashboard/user/orders (U2): every order with order + payment badges, filtered by status in the URL. */
export function BuyerOrders() {
  const { data: orders, isPending, isError, error, refetch } = useMyOrders();
  const chips = ORDER_FILTERS.map((f) => ({
    value: f.value,
    label: f.label,
    count: orders ? (f.value === "all" ? orders.length : orders.filter((o) => o.status === f.value).length) : undefined,
  }));
  const status = useChipValue(chips);
  const rows = (orders ?? []).filter((o) => status === "all" || o.status === status);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={DASHBOARD_EYEBROW.user} title="My orders" />
      <FilterChips chips={chips} label="Filter orders by status" />
      {isPending ? (
        <TableSkeleton />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : orders.length === 0 ? (
        <section className="rounded-lg border border-line bg-white">
          <EmptyState
            compact
            pose="hello"
            title="No orders yet"
            description="When you reserve kilos from a batch, the order and its payment show up here."
            actions={
              <Button asChild size="lg">
                <Link href="/batches">Browse harvests</Link>
              </Button>
            }
          />
        </section>
      ) : rows.length === 0 ? (
        <section className="rounded-lg border border-line bg-white">
          <EmptyState compact title="Nothing here" description={`You have no ${status} orders.`} />
        </section>
      ) : (
        <DataTable
          caption="Your orders"
          rows={rows}
          rowKey={(o) => o._id}
          card={(o) => <OrderCard order={o} />}
          footer={`Showing ${rows.length} of ${orders.length} ${orders.length === 1 ? "order" : "orders"}`}
          columns={[
            { key: "batch", header: "Batch", cell: (o) => <OrderBatchCell order={o} /> },
            { key: "kg", header: "Kg", align: "right", cell: (o) => formatKg(o.quantityKg) },
            { key: "total", header: "Total", align: "right", cell: (o) => formatBDT(o.totalAmount) },
            { key: "harvest", header: "Harvest", cell: (o) => formatDate(o.harvestDate) },
            { key: "placed", header: "Ordered", cell: (o) => formatDate(o.createdAt) },
            { key: "order", header: "Order", cell: (o) => <StatusBadge status={o.status} /> },
            { key: "payment", header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} /> },
          ]}
        />
      )}
    </div>
  );
}
