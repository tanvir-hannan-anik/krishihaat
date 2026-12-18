"use client";

import Link from "next/link";
import { DataTable, TableSkeleton } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterChips, useChipValue } from "@/components/shared/FilterChips";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { BatchCell, SoldCell } from "@/features/operator/components/MyBatches";
import { BATCH_FILTERS } from "@/features/operator/status";
import { formatBDT } from "@/lib/format";
import { useAdminBatches } from "../api";
import { useT } from "@/i18n/t";

/** /dashboard/admin/batches (M4): every batch, read-only monitoring. Operators change their own batches. */
export function AdminBatches() {
  const { data: batches, isPending, isError, error, refetch } = useAdminBatches();
  const chips = BATCH_FILTERS.map((f) => ({
    value: f.value,
    label: f.label,
    count: batches ? (f.value === "all" ? batches.length : batches.filter((b) => b.status === f.value).length) : undefined,
  }));
  const status = useChipValue(chips);
  const rows = (batches ?? []).filter((b) => status === "all" || b.status === status);
  const { t, n, date } = useT();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={DASHBOARD_EYEBROW.admin} title="All batches" />
      <FilterChips chips={chips} label="Filter batches by status" />
      {isPending ? (
        <TableSkeleton />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : rows.length === 0 ? (
        <section className="rounded-lg border border-line bg-white">
          <EmptyState compact pose="sleep" title={batches.length ? t("No batches with this status") : t("No batches yet")} description="Batches appear here as soon as operators list them." />
        </section>
      ) : (
        <DataTable
          caption="All batches"
          rows={rows}
          rowKey={(b) => b._id}
          footer="Read-only. Operators change their own batches."
          card={(b) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <BatchCell batch={b} />
                <StatusBadge status={b.status} />
              </div>
              <p className="text-sm text-muted-foreground">
                {b.farmName} · {t("harvest")} {date(b.harvestDate)} · {n(`${formatBDT(b.pricePerKg)}/${t("kg")}`)}
              </p>
              <SoldCell batch={b} />
            </div>
          )}
          columns={[
            {
              key: "batch",
              header: "Batch",
              cell: (b) => (
                <Link href={`/batches/${b._id}`} className="block hover:underline">
                  <BatchCell batch={b} />
                </Link>
              ),
            },
            {
              key: "operator",
              header: "Operator",
              cell: (b) => (
                <div className="min-w-0">
                  <p className="truncate font-semibold">{b.farmName}</p>
                  <p className="truncate text-[13px] text-muted-foreground">{b.operatorEmail}</p>
                </div>
              ),
            },
            { key: "harvest", header: "Harvest", cell: (b) => <span className="whitespace-nowrap">{date(b.harvestDate)}</span> },
            { key: "price", header: "Per kg", align: "right", cell: (b) => n(formatBDT(b.pricePerKg)) },
            { key: "sold", header: "Sold", cell: (b) => <SoldCell batch={b} /> },
            { key: "status", header: "Status", cell: (b) => <StatusBadge status={b.status} /> },
          ]}
        />
      )}
    </div>
  );
}
