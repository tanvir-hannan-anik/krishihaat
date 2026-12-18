"use client";

import Link from "next/link";
import { DataTable, TableSkeleton } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatStrip, StatStripSkeleton } from "@/components/shared/StatStrip";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { useMyOrders } from "@/features/orders/api";
import { useMyPayments } from "@/features/payments/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Order, Payment } from "@/types/domain";

/**
 * /dashboard/user/payments (U3): every payment attempt (VALID / FAILED / CANCELLED). A VALID payment
 * whose order was later cancelled shows "Refund pending" (the payment record itself never changes).
 */
export function BuyerPayments() {
  const payments = useMyPayments();
  const orders = useMyOrders();
  const isPending = payments.isPending || orders.isPending;
  const failed = payments.isError ? payments : orders.isError ? orders : null;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={DASHBOARD_EYEBROW.user} title="Payment history" />
      {isPending ? (
        <>
          <StatStripSkeleton count={3} />
          <TableSkeleton />
        </>
      ) : failed ? (
        <ErrorState error={failed.error} onRetry={() => void failed.refetch()} />
      ) : (
        <History payments={payments.data!} orders={orders.data!} />
      )}
    </div>
  );
}

function History({ payments, orders }: { payments: Payment[]; orders: Order[] }) {
  const byId = new Map(orders.map((o) => [o._id, o]));
  const refundOf = (p: Payment) => p.status === "VALID" && byId.get(p.orderId)?.paymentStatus === "refund_pending";
  const valid = payments.filter((p) => p.status === "VALID" && !refundOf(p));
  const refunds = payments.filter(refundOf);
  const notCharged = payments.filter((p) => p.status !== "VALID").length;

  return (
    <>
      <StatStrip
        className="lg:grid-cols-3"
        stats={[
          { label: "Paid", value: formatBDT(valid.reduce((n, p) => n + p.amount, 0)), hint: `${valid.length} ${valid.length === 1 ? "payment" : "payments"}`, tone: "good" },
          { label: "Not charged", value: notCharged, hint: "Failed or cancelled" },
          {
            label: "Refund pending",
            value: formatBDT(refunds.reduce((n, p) => n + p.amount, 0)),
            hint: refunds.length ? `${refunds.length} cancelled ${refunds.length === 1 ? "batch" : "batches"}` : "Nothing to refund",
          },
        ]}
      />
      {payments.length === 0 ? (
        <section className="rounded-lg border border-line bg-white">
          <EmptyState
            compact
            pose="hello"
            title="No payments yet"
            description="Each payment you make for a pre-order is recorded here with its transaction ID."
            actions={
              <Button asChild size="lg">
                <Link href="/batches">Browse harvests</Link>
              </Button>
            }
          />
        </section>
      ) : (
        <DataTable
          caption="Your payments"
          rows={payments}
          rowKey={(p) => p._id}
          columns={[
            { key: "batch", header: "Batch", cell: (p) => <span className="font-semibold">{byId.get(p.orderId)?.batchTitle ?? p.cropName}</span> },
            { key: "amount", header: "Amount", align: "right", cell: (p) => formatBDT(p.amount) },
            { key: "tran", header: "Transaction ID", cell: (p) => <span className="font-mono text-[13px] break-all">{p.tranId}</span> },
            { key: "method", header: "Method", cell: (p) => p.cardType || "None" },
            { key: "status", header: "Status", cell: (p) => <StatusBadge status={refundOf(p) ? "refund_pending" : p.status} /> },
            { key: "date", header: "Date", cell: (p) => formatDate(p.createdAt) },
          ]}
        />
      )}
    </>
  );
}
