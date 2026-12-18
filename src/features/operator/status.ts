import type { BatchStatusResult, BatchStatusTarget } from "@/types/domain";

export const BATCH_FILTERS = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const;

/** What each status move means for buyers, in the confirm dialog. */
export const STATUS_ACTION: Record<BatchStatusTarget, { label: string; title: (t: string) => string; body: string; confirm: string }> = {
  dispatched: {
    label: "Mark dispatched",
    title: (t) => `Mark “${t}” as dispatched?`,
    body: "The batch stops taking orders and every paid order moves to Dispatched. You can't reopen it.",
    confirm: "Mark dispatched",
  },
  delivered: {
    label: "Mark delivered",
    title: (t) => `Mark “${t}” as delivered?`,
    body: "Every dispatched order moves to Delivered. This is the final step.",
    confirm: "Mark delivered",
  },
  cancelled: {
    label: "Cancel",
    title: (t) => `Cancel “${t}”?`,
    body: "Paid orders are cancelled and marked refund pending; unpaid ones are closed. You can't undo this.",
    confirm: "Cancel batch",
  },
};

/** "Marked dispatched. 3 orders moved to dispatched." from the server's cascade report. */
export function statusToast(result: BatchStatusResult) {
  const moved = result.orders.reduce((n, o) => n + o.count, 0);
  const refunds = result.orders.filter((o) => o.paymentStatus === "refund_pending").reduce((n, o) => n + o.count, 0);
  const head = `Batch marked ${result.to}.`;
  if (!moved) return `${head} No orders needed changing.`;
  return `${head} ${moved} ${moved === 1 ? "order" : "orders"} updated${refunds ? `, ${refunds} marked refund pending` : ""}.`;
}
