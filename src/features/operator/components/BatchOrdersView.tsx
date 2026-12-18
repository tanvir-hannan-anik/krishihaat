"use client";

import { Download } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { DataTable, TableSkeleton } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Thumb } from "@/components/shared/Thumb";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/errors";
import { formatBDT, formatDateTime, formatKg } from "@/lib/format";
import type { BatchOrdersResult, OwnBatch } from "@/types/domain";
import { useBatchOrders, useMyBatches } from "../api";
import { useOperatorAccess } from "../useOperatorAccess";
import { VerificationBanner } from "./VerificationBanner";
import { T, useT } from "@/i18n/t";

type Row = BatchOrdersResult["orders"][number];

/** Builds a CSV of the buyer list in the browser (no extra endpoint). */
function downloadCsv(batch: OwnBatch, rows: Row[]) {
  const head = ["Buyer", "Email", "Phone", "District", "Address", "Kg", "Total (BDT)", "Order", "Payment", "Transaction", "Ordered"];
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = rows.map((o) =>
    [o.buyerName, o.buyerEmail, o.buyerPhone, o.deliveryDistrict, o.deliveryAddress, o.quantityKg, o.totalAmount, o.status, o.paymentStatus, o.tranId, formatDateTime(o.createdAt)].map(esc).join(","),
  );
  const blob = new Blob([[head.map(esc).join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: `${batch.title.replace(/[^\w-]+/g, "-").toLowerCase()}-buyers.csv` });
  a.click();
  URL.revokeObjectURL(url);
}

/** /dashboard/operator/my-batches/[id]/orders (kit 33): who paid for one batch, with the server's summary. */
export function BatchOrdersView() {
  const { id } = useParams<{ id: string }>();
  const access = useOperatorAccess();
  const batches = useMyBatches();
  const orders = useBatchOrders(id);
  const batch = batches.data?.find((b) => b._id === id);

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs items={[{ label: "My batches", href: "/dashboard/operator/my-batches" }, { label: batch?.title ?? "Orders" }]} />
        <PageHeader title="Orders for this batch" className="mt-2" />
      </div>
      {!access.isPending && !access.isVerified ? (
        <VerificationBanner phone={access.me?.phone} />
      ) : orders.isPending || batches.isPending ? (
        <>
          <Skeleton className="h-32 w-full rounded-lg" />
          <TableSkeleton />
        </>
      ) : orders.isError ? (
        orders.error instanceof ApiError && (orders.error.status === 404 || orders.error.status === 403) ? (
          <section className="rounded-lg border border-line bg-white">
            <EmptyState
              compact
              pose="sorry"
              title="We couldn't find that batch"
              description="It isn't one of your batches, or it was deleted."
              actions={
                <Button asChild variant="outline-brand" size="lg">
                  <Link href="/dashboard/operator/my-batches"><T>Back to my batches</T></Link>
                </Button>
              }
            />
          </section>
        ) : (
          <ErrorState error={orders.error} onRetry={() => void orders.refetch()} />
        )
      ) : (
        <Content batch={batch} data={orders.data} />
      )}
    </div>
  );
}

function Content({ batch, data }: { batch?: OwnBatch; data: BatchOrdersResult }) {
  const { summary, orders } = data;
  const { t, n, date, place } = useT();
  return (
    <>
      <section className="flex flex-col gap-5 rounded-lg border border-line bg-white p-4 sm:p-5 lg:flex-row lg:items-center">
        {batch && (
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <Thumb src={batch.image} className="size-20" />
            <div className="min-w-0">
              <h2 className="truncate font-display text-xl font-bold text-ink sm:text-2xl">{batch.title}</h2>
              <p className="text-sm text-muted-foreground">
                {t("Harvest {date}, {price} per kg, minimum {kg}", { date: date(batch.harvestDate), price: n(formatBDT(batch.pricePerKg)), kg: n(formatKg(batch.minOrderKg)) })}
              </p>
              <StatusBadge status={summary.batchStatus} className="mt-1.5" />
            </div>
          </div>
        )}
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:divide-x lg:divide-line">
          {[
            ["Orders", summary.totalOrders.toLocaleString("en-IN")],
            ["Kilos sold", formatKg(summary.kgSold)],
            ["Left", formatKg(summary.kgRemaining)],
            ["Revenue", formatBDT(summary.revenue)],
          ].map(([label, value]) => (
            <div key={label} className="lg:px-5">
              <dt className="text-sm text-muted-foreground">{t(label!)}</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-ink">{n(value!)}</dd>
            </div>
          ))}
        </dl>
      </section>

      {summary.refundPendingOrders > 0 && (
        <p role="status" className="rounded-lg bg-plum-50 p-4 text-sm text-plum-700">
          {t("{n} paid orders are waiting for a refund ({amount}). KrishiHaat handles refunds.", { n: summary.refundPendingOrders, amount: n(formatBDT(summary.refundPendingAmount)) })}
        </p>
      )}

      <section aria-labelledby="buyers-title" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 id="buyers-title" className="font-display text-xl font-bold text-ink">
            {t("Who reserved this batch")}
          </h2>
          {batch && orders.length > 0 && (
            <Button variant="ghost" onClick={() => downloadCsv(batch, orders)} className="font-semibold text-paddy-800">
              <Download /> {t("Download list")}
            </Button>
          )}
        </div>
        {orders.length === 0 ? (
          <section className="rounded-lg border border-line bg-white">
            <EmptyState compact pose="sleep" title="No buyers yet" description="Paid orders for this batch will be listed here with the delivery details." />
          </section>
        ) : (
          <DataTable
            caption="Buyers who paid for this batch"
            rows={orders}
            rowKey={(o) => o._id}
            columns={[
              {
                key: "buyer",
                header: "Buyer",
                hideOnCard: false,
                cell: (o) => (
                  <div className="flex min-w-0 items-center gap-3 text-left">
                    <UserAvatar name={o.buyerName} className="size-9" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{o.buyerName}</p>
                      <p className="truncate text-[13px] text-muted-foreground">{o.buyerEmail}</p>
                    </div>
                  </div>
                ),
              },
              { key: "phone", header: "Phone", cell: (o) => <span className="whitespace-nowrap">{o.buyerPhone}</span> },
              {
                key: "to",
                header: "Deliver to",
                cell: (o) => (
                  <span>
                    {o.deliveryAddress}, {place(o.deliveryDistrict)}
                  </span>
                ),
              },
              { key: "kg", header: "Kg", align: "right", cell: (o) => n(formatKg(o.quantityKg)) },
              { key: "total", header: "Total", align: "right", cell: (o) => n(formatBDT(o.totalAmount)) },
              { key: "order", header: "Order", cell: (o) => <StatusBadge status={o.status} /> },
              { key: "payment", header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} /> },
            ]}
          />
        )}
      </section>
    </>
  );
}
