"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTable, TableSkeleton } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterChips, useChipValue } from "@/components/shared/FilterChips";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Thumb } from "@/components/shared/Thumb";
import { Button } from "@/components/ui/button";
import { CROP_CATEGORIES } from "@/constants/categories";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { useAdminCrops, useDeleteCrop, useUpdateCrop } from "@/features/crops/api";
import { ApiError, errorMessage } from "@/lib/api/errors";
import type { AdminCrop } from "@/types/domain";
import { CropDialog } from "./CropDialog";
import { useT } from "@/i18n/t";

const uses = (n: number, t: (s: string, v?: Record<string, number>) => string) => t(n === 1 ? "{n} batch uses it" : "{n} batches use it", { n });

/** /dashboard/admin/crops (M2): table, add/edit dialog, activate/deactivate, delete with the in-use guard. */
export function AdminCrops() {
  const { data: crops, isPending, isError, error, refetch } = useAdminCrops();
  const [dialog, setDialog] = useState<{ open: boolean; crop: AdminCrop | null }>({ open: false, crop: null });
  const { t } = useT();
  const chips = [
    { value: "all", label: "All", count: crops?.length },
    ...CROP_CATEGORIES.map((c) => ({ value: c, label: c, count: crops?.filter((x) => x.category === c).length })),
  ];
  const category = useChipValue(chips, "category");
  const rows = (crops ?? []).filter((c) => category === "all" || c.category === category);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={DASHBOARD_EYEBROW.admin}
        title="Crops"
        actions={
          <Button size="xl" onClick={() => setDialog({ open: true, crop: null })}>
            <Plus /> {t("Add a crop")}
          </Button>
        }
      />
      <FilterChips chips={chips} param="category" label="Filter crops by category" />
      {isPending ? (
        <TableSkeleton />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : rows.length === 0 ? (
        <section className="rounded-lg border border-line bg-white">
          <EmptyState
            compact
            title={crops.length ? "No crops in this category" : "No crops yet"}
            description="Add the crops operators can list batches for."
            actions={
              <Button size="lg" onClick={() => setDialog({ open: true, crop: null })}>
                <Plus /> {t("Add a crop")}
              </Button>
            }
          />
        </section>
      ) : (
        <DataTable
          caption="Crops"
          rows={rows}
          rowKey={(c) => c._id}
          card={(c) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <CropCell crop={c} />
                <StatusBadge status={c.isActive ? "active" : "inactive"} />
              </div>
              <p className="text-sm text-muted-foreground">
                {t(c.category)}
                {c.season ? ` · ${c.season}` : ""}
              </p>
              <div className="border-t border-line pt-3">
                <CropActions crop={c} onEdit={() => setDialog({ open: true, crop: c })} />
              </div>
            </div>
          )}
          columns={[
            { key: "crop", header: "Crop", cell: (c) => <CropCell crop={c} /> },
            { key: "category", header: "Category", cell: (c) => t(c.category) },
            { key: "season", header: "Season", cell: (c) => c.season || <span className="text-muted-foreground">{t("Not set")}</span> },
            { key: "batches", header: "Batches", align: "right", cell: (c) => c.batchCount },
            { key: "status", header: "Status", cell: (c) => <StatusBadge status={c.isActive ? "active" : "inactive"} /> },
            { key: "actions", header: <span className="sr-only">{t("Actions")}</span>, cell: (c) => <CropActions crop={c} onEdit={() => setDialog({ open: true, crop: c })} /> },
          ]}
        />
      )}
      <CropDialog open={dialog.open} crop={dialog.crop} onOpenChange={(open) => setDialog((d) => ({ ...d, open }))} />
    </div>
  );
}

function CropCell({ crop }: { crop: AdminCrop }) {
  const { t } = useT();
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Thumb src={crop.image} />
      <div className="min-w-0">
        <p className="truncate font-semibold text-ink">{crop.name}</p>
        <p className="text-[13px] text-muted-foreground">{uses(crop.batchCount, t)}</p>
      </div>
    </div>
  );
}

function CropActions({ crop, onEdit }: { crop: AdminCrop; onEdit: () => void }) {
  const update = useUpdateCrop();
  const del = useDeleteCrop();
  const { t } = useT();
  const toggle = () =>
    update.mutate(
      { id: crop._id, body: { isActive: !crop.isActive } },
      {
        onSuccess: () => toast.success(t(crop.isActive ? "{name} deactivated" : "{name} activated", { name: crop.name }), { description: crop.isActive ? t("Operators can't list it for new batches.") : t("Operators can list it again.") }),
        onError: (err) => toast.error(errorMessage(err)),
      },
    );

  return (
    <div className="flex items-center justify-end gap-2">
      <Button variant="outline" size="icon-lg" aria-label={t("Edit {name}", { name: crop.name })} title={t("Edit")} onClick={onEdit}>
        <Pencil />
      </Button>
      <Button variant={crop.isActive ? "ghost" : "outline-brand"} size="lg" className="min-w-28 font-semibold text-paddy-800" onClick={toggle} disabled={update.isPending}>
        {crop.isActive ? t("Deactivate") : t("Activate")}
      </Button>
      <ConfirmDialog
        trigger={
          <Button variant="outline" size="icon-lg" aria-label={t("Delete {name}", { name: crop.name })} title={t("Delete")} className="text-khata-700 hover:bg-khata-50">
            <Trash2 />
          </Button>
        }
        title={t("Delete {name}?", { name: crop.name })}
        description={
          crop.batchCount > 0
            ? `${uses(crop.batchCount, t)}, ${t("so the server will refuse. Deactivate it instead to hide it from new batches.")}`
            : "It is removed for good. No batch uses it."
        }
        confirmLabel="Delete crop"
        pendingLabel="Deleting…"
        onConfirm={async () => {
          try {
            await del.mutateAsync(crop._id);
            toast.success(t("{name} deleted.", { name: crop.name }));
          } catch (err) {
            if (err instanceof ApiError && err.code === "CROP_IN_USE") toast.error(t("{name} can't be deleted", { name: crop.name }), { description: `${uses(crop.batchCount, t)}. ${t("Deactivate it instead.")}` });
            else toast.error(errorMessage(err));
            throw err;
          }
        }}
      />
    </div>
  );
}
