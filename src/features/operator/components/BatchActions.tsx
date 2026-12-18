"use client";

import { Eye, Pencil, Trash2, UsersRound } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { formatKg } from "@/lib/format";
import type { BatchStatusTarget, OwnBatch } from "@/types/domain";
import { useDeleteBatch, useSetBatchStatus } from "../api";
import { STATUS_ACTION, statusToast } from "../status";

/** Icon button with a tooltip (the kit's eye / pencil / bin squares). */
function IconAction({ label, href, onClick, disabled, danger }: { label: string; href?: string; onClick?: () => void; disabled?: boolean; danger?: boolean }) {
  const cls = danger ? "text-khata-700 hover:bg-khata-50" : "text-ink";
  const button = href && !disabled ? (
    <Button asChild variant="outline" size="icon-lg" className={cls}>
      <Link href={href} aria-label={label}>
        {iconFor(label)}
      </Link>
    </Button>
  ) : (
    <Button variant="outline" size="icon-lg" className={cls} aria-label={label} onClick={onClick} disabled={disabled}>
      {iconFor(label)}
    </Button>
  );
  return (
    <Tooltip>
      <TooltipTrigger asChild>{disabled ? <span tabIndex={0}>{button}</span> : button}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function iconFor(label: string) {
  if (label.startsWith("View")) return <Eye />;
  if (label.startsWith("Edit")) return <Pencil />;
  if (label.startsWith("Delete")) return <Trash2 />;
  return <UsersRound />;
}

/** One status move behind a confirm dialog; the toast reports the server's order cascade. */
export function StatusAction({ batch, to, verified, size = "lg" }: { batch: OwnBatch; to: BatchStatusTarget; verified: boolean; size?: "lg" | "default" }) {
  const setStatus = useSetBatchStatus();
  const action = STATUS_ACTION[to];
  const danger = to === "cancelled";
  const body =
    to === "cancelled" && batch.soldKg > 0
      ? `Buyers have paid for ${formatKg(batch.soldKg)}. Their orders will be cancelled and marked refund pending. You can't undo this.`
      : action.body;

  return (
    <ConfirmDialog
      trigger={
        <Button variant={danger ? "outline" : "outline-brand"} size={size} disabled={!verified} className={danger ? "border-khata-300 font-semibold text-khata-700 hover:bg-khata-50" : undefined}>
          {action.label}
        </Button>
      }
      title={action.title(batch.title)}
      description={body}
      tone={danger ? "danger" : "default"}
      confirmLabel={action.confirm}
      pendingLabel="Saving…"
      cancelLabel={danger ? "Keep the batch" : "Not yet"}
      onConfirm={async () => {
        try {
          const result = await setStatus.mutateAsync({ id: batch._id, status: to });
          toast.success(statusToast(result));
        } catch (err) {
          toast.error(errorMessage(err));
          throw err;
        }
      }}
    />
  );
}

/**
 * The row actions of a batch (kit 32): view · buyers · edit · delete (open with nothing sold) or
 * Cancel (open with sales) · Mark dispatched (open) · Mark delivered (dispatched). Writes need a
 * verified operator; the server re-checks ownership, state and verification on every call.
 */
export function BatchActions({ batch, verified }: { batch: OwnBatch; verified: boolean }) {
  const del = useDeleteBatch();
  const open = batch.status === "open";
  const locked = verified ? undefined : "After verification";

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <IconAction label="View public page" href={`/batches/${batch._id}`} />
      <IconAction label={verified ? "Buyers and orders" : `Buyers and orders (${locked})`} href={`/dashboard/operator/my-batches/${batch._id}/orders`} disabled={!verified} />
      {open && <IconAction label={verified ? "Edit batch" : `Edit batch (${locked})`} href={`/dashboard/operator/my-batches/${batch._id}/edit`} disabled={!verified} />}
      {open && batch.soldKg === 0 && !verified && <IconAction label={`Delete batch (${locked})`} danger disabled />}
      {open && batch.soldKg === 0 && verified && (
        <ConfirmDialog
          trigger={
            <Button variant="outline" size="icon-lg" aria-label="Delete batch" title="Delete batch" className="text-khata-700 hover:bg-khata-50">
              <Trash2 />
            </Button>
          }
          title={`Delete “${batch.title}”?`}
          description="The listing is removed for good. Nobody has paid for it yet, so no buyer is affected."
          confirmLabel="Delete batch"
          pendingLabel="Deleting…"
          onConfirm={async () => {
            try {
              await del.mutateAsync(batch._id);
              toast.success("Batch deleted.");
            } catch (err) {
              toast.error(err instanceof ApiError && err.code === "BATCH_HAS_ORDERS" ? "Buyers have paid for this batch. Cancel it instead." : errorMessage(err));
              throw err;
            }
          }}
        />
      )}
      {open && batch.soldKg > 0 && <StatusAction batch={batch} to="cancelled" verified={verified} />}
      {open && <StatusAction batch={batch} to="dispatched" verified={verified} />}
      {batch.status === "dispatched" && <StatusAction batch={batch} to="delivered" verified={verified} />}
    </div>
  );
}
