import type { Order, OrderStatus } from "@/types/domain";

/** Order states where the buyer's money was taken and the order still stands. */
const PAID_STATES: OrderStatus[] = ["confirmed", "dispatched", "delivered"];

/**
 * Buyer overview figures (U1) from the buyer's COMPLETE order list (GET /orders/my is not paginated),
 * so they are exact. Amounts come from the server-computed `totalAmount`; nothing is re-priced here.
 */
export function buyerStats(orders: Order[]) {
  const paid = orders.filter((o) => o.paymentStatus === "paid" && PAID_STATES.includes(o.status));
  return {
    totalOrders: orders.length,
    activeOrders: orders.filter((o) => o.status === "confirmed" || o.status === "dispatched").length,
    totalKg: paid.reduce((n, o) => n + o.quantityKg, 0),
    farms: new Set(paid.map((o) => o.farmName)).size,
    totalSpent: paid.reduce((n, o) => n + o.totalAmount, 0),
    paidOrders: paid.length,
    refundPending: orders.filter((o) => o.paymentStatus === "refund_pending"),
  };
}

export const ORDER_FILTERS: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];
