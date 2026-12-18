import type { BatchStatusResult, BatchStatusTarget } from "@/types/domain";

export const BATCH_FILTERS = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const;

/** What each status move means for buyers, in the confirm dialog. */
export const STATUS_ACTION: Record<BatchStatusTarget, { label: string; /** Text key with `{title}`, translated by the caller. */
    title: string; body: string; confirm: string }> = {
  dispatched: {
    label: "Mark dispatched",
    title: "Mark “{title}” as dispatched?",
    body: "The batch stops taking orders and every paid order moves to Dispatched. You can't reopen it.",
    confirm: "Mark dispatched",
  },
  delivered: {
    label: "Mark delivered",
    title: "Mark “{title}” as delivered?",
    body: "Every dispatched order moves to Delivered. This is the final step.",
    confirm: "Mark delivered",
  },
  cancelled: {
    label: "Cancel",
    title: "Cancel “{title}”?",
    body: "Paid orders are cancelled and marked refund pending; unpaid ones are closed. You can't undo this.",
    confirm: "Cancel batch",
  },
};

/** "Marked dispatched. 3 orders moved to dispatched." from the server's cascade report. */
export function statusToast(result: BatchStatusResult, t: (text: string, vars?: Record<string, string | number>) => string = (x) => x) {
  const moved = result.orders.reduce((n, o) => n + o.count, 0);
  const refunds = result.orders.filter((o) => o.paymentStatus === "refund_pending").reduce((n, o) => n + o.count, 0);
  const head = t("Batch marked {status}.", { status: t(result.to) });
  if (!moved) return `${head} ${t("No orders needed changing.")}`;
  return `${head} ${refunds ? t("{n} orders updated, {r} marked refund pending.", { n: moved, r: refunds }) : t("{n} orders updated.", { n: moved })}`;
}
