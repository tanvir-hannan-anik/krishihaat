"use client";

import { DataTable, TableSkeleton } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterChips, useChipValue } from "@/components/shared/FilterChips";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatStrip, StatStripSkeleton } from "@/components/shared/StatStrip";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { formatBDT } from "@/lib/format";
import type { AdminPayment } from "@/types/domain";
import { useAdminPayments } from "../api";
import { useT } from "@/i18n/t";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
] as const;

/**
 * /dashboard/admin/transactions (M5): every payment attempt. Revenue figures are the server's
 * (`meta`: net revenue of orders still paid, gross VALID total, refund-pending amount).
 */
export function AdminTransactions() {
  const { data, isPending, isError, error, refetch } = useAdminPayments();
  const payments = data?.payments;
  const count = (s: AdminPayment["status"]) => payments?.filter((p) => p.status === s).length ?? 0;
  const chips = FILTERS.map((f) => ({ value: f.value, label: f.label, count: payments ? (f.value === "all" ? payments.length : count(f.value)) : undefined }));
  const status = useChipValue(chips);
  const rows = (payments ?? []).filter((p) => status === "all" || p.status === status);
  const { t, n, date } = useT();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={DASHBOARD_EYEBROW.admin} title="Transactions" />
      {isPending ? (
        <>
          <StatStripSkeleton />
          <TableSkeleton />
        </>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <StatStrip
            stats={[
              { label: "Revenue", value: formatBDT(data.meta.revenue), hint: "Paid orders that still stand", tone: "good" },
              {
                label: "Valid payments",
                value: formatBDT(data.meta.totalValidRevenue),
                hint: data.meta.refundPendingAmount ? t("{amount} refund pending", { amount: n(formatBDT(data.meta.refundPendingAmount)) }) : t("{n} payments", { n: count("VALID") }),
                tone: data.meta.refundPendingAmount ? "warn" : "default",
              },
              { label: "Failed", value: count("FAILED"), hint: "Nothing was charged" },
              { label: "Cancelled", value: count("CANCELLED"), hint: "By the buyer" },
            ]}
          />
          <FilterChips chips={chips} label="Filter transactions by status" />
          {rows.length === 0 ? (
            <section className="rounded-lg border border-line bg-white">
              <EmptyState compact pose="sleep" title="No transactions here" description="Payment attempts appear here as buyers pay online." />
            </section>
          ) : (
            <DataTable
              caption="Transactions"
              rows={rows}
              rowKey={(p) => p._id}
              columns={[
                {
                  key: "tran",
                  header: "Transaction",
                  cell: (p) => (
                    <div>
                      <p className="font-mono text-[13px] font-semibold break-all">{p.tranId}</p>
                      <p className="text-[13px] text-muted-foreground">{date(p.createdAt)}</p>
                    </div>
                  ),
                },
                { key: "buyer", header: "Buyer", cell: (p) => <span className="break-all">{p.buyerEmail}</span> },
                { key: "operator", header: "Operator", cell: (p) => <span className="break-all">{p.operatorEmail}</span> },
                { key: "crop", header: "Crop", cell: (p) => p.cropName },
                { key: "amount", header: "Amount", align: "right", cell: (p) => n(formatBDT(p.amount)) },
                { key: "method", header: "Method", cell: (p) => p.cardType || t("None") },
                { key: "status", header: "Status", cell: (p) => <StatusBadge status={p.status} /> },
              ]}
            />
          )}
        </>
      )}
    </div>
  );
}
