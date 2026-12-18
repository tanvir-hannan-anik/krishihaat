"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { DataTable, TableSkeleton } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterChips, useChipValue } from "@/components/shared/FilterChips";
import { KgTally } from "@/components/shared/KgTally";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Thumb } from "@/components/shared/Thumb";
import { Button } from "@/components/ui/button";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { formatBDT, formatDate, formatKg } from "@/lib/format";
import type { OwnBatch } from "@/types/domain";
import { useMyBatches } from "../api";
import { BATCH_FILTERS } from "../status";
import { useOperatorAccess } from "../useOperatorAccess";
import { BatchActions } from "./BatchActions";
import { VerificationBanner } from "./VerificationBanner";

export function SoldCell({ batch }: { batch: Pick<OwnBatch, "soldKg" | "totalKg"> }) {
  return (
    <div className="min-w-36">
      <p className="text-[13px] text-ink tabular-nums">
        {batch.soldKg.toLocaleString("en-IN")} of {formatKg(batch.totalKg)} sold
      </p>
      <KgTally tone="sold" available={batch.soldKg} total={batch.totalKg} blocks={10} className="mt-1.5 w-36" />
    </div>
  );
}

export function BatchCell({ batch, sub }: { batch: Pick<OwnBatch, "image" | "title" | "cropName" | "_id">; sub?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Thumb src={batch.image} />
      <div className="min-w-0">
        <p className="truncate font-semibold text-ink">{batch.title}</p>
        <p className="truncate text-[13px] text-muted-foreground">{sub ?? batch.cropName}</p>
      </div>
    </div>
  );
}

/** /dashboard/operator/my-batches (O3): every own batch, status chips, row actions. */
export function MyBatches() {
  const access = useOperatorAccess();
  const { data: batches, isPending, isError, error, refetch } = useMyBatches();
  const chips = BATCH_FILTERS.map((f) => ({
    value: f.value,
    label: f.label,
    count: batches ? (f.value === "all" ? batches.length : batches.filter((b) => b.status === f.value).length) : undefined,
  }));
  const status = useChipValue(chips);
  const rows = (batches ?? []).filter((b) => status === "all" || b.status === status);
  const verified = access.isVerified;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={DASHBOARD_EYEBROW.operator}
        title="My batches"
        actions={
          verified && (
            <Button asChild size="lg">
              <Link href="/dashboard/operator/add-batch">
                <Plus /> Add a batch
              </Link>
            </Button>
          )
        }
      />
      {!access.isPending && !verified && <VerificationBanner phone={access.me?.phone} />}
      <FilterChips chips={chips} label="Filter batches by status" />
      {isPending || access.isPending ? (
        <TableSkeleton />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : batches.length === 0 ? (
        <section className="rounded-lg border border-line bg-white">
          <EmptyState
            compact
            pose="sleep"
            title="No batches yet"
            description={verified ? "List your next harvest so buyers can reserve kilos before it is picked." : "You can list batches once an admin verifies your farm group."}
            actions={
              verified && (
                <Button asChild size="lg">
                  <Link href="/dashboard/operator/add-batch">
                    <Plus /> Add a batch
                  </Link>
                </Button>
              )
            }
          />
        </section>
      ) : rows.length === 0 ? (
        <section className="rounded-lg border border-line bg-white">
          <EmptyState compact title="Nothing here" description={`You have no ${status} batches.`} />
        </section>
      ) : (
        <DataTable
          caption="Your batches"
          rows={rows}
          rowKey={(b) => b._id}
          footer={`Showing ${rows.length} of ${batches.length} ${batches.length === 1 ? "batch" : "batches"}`}
          card={(b) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <BatchCell batch={b} />
                <StatusBadge status={b.status} />
              </div>
              <div className="flex flex-wrap items-end justify-between gap-3 text-sm">
                <SoldCell batch={b} />
                <p className="text-muted-foreground">
                  {formatBDT(b.pricePerKg)}/kg · harvest {formatDate(b.harvestDate)}
                </p>
              </div>
              <div className="border-t border-line pt-3">
                <BatchActions batch={b} verified={verified} />
              </div>
            </div>
          )}
          columns={[
            { key: "batch", header: "Batch", cell: (b) => <BatchCell batch={b} />, className: "min-w-56" },
            { key: "harvest", header: "Harvest", cell: (b) => <span className="whitespace-nowrap">{formatDate(b.harvestDate)}</span> },
            { key: "sold", header: "Sold", cell: (b) => <SoldCell batch={b} /> },
            { key: "price", header: "Per kg", align: "right", cell: (b) => formatBDT(b.pricePerKg) },
            { key: "status", header: "Status", cell: (b) => <StatusBadge status={b.status} /> },
            { key: "actions", header: <span className="sr-only">Actions</span>, cell: (b) => <BatchActions batch={b} verified={verified} /> },
          ]}
        />
      )}
    </div>
  );
}
