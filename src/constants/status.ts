/**
 * The ONE source of status colours (UI kit `Theme/status-badges.ts`, same labels, same colours,
 * expressed as kit token classes). Render statuses only through <StatusBadge>.
 */
export const STATUS = {
  // Batch
  open: { label: "Open", className: "bg-paddy-50 text-paddy-700" },
  sold_out: { label: "Sold out", className: "bg-khata-50 text-khata-700" },
  dispatched: { label: "Dispatched", className: "bg-river-50 text-river-700" },
  delivered: { label: "Delivered", className: "bg-paddy-100 text-paddy-900" },
  cancelled: { label: "Cancelled", className: "bg-sunk text-muted-foreground" },
  // Order
  pending: { label: "Pending", className: "bg-turmeric-50 text-turmeric-700" },
  confirmed: { label: "Confirmed", className: "bg-paddy-50 text-paddy-700" },
  failed: { label: "Failed", className: "bg-khata-50 text-khata-700" },
  // Payment (order.paymentStatus)
  paid: { label: "Paid", className: "bg-paddy-50 text-paddy-700" },
  unpaid: { label: "Unpaid", className: "bg-sunk text-muted-foreground" },
  refund_pending: { label: "Refund pending", className: "bg-plum-50 text-plum-700" },
  // Transactions (payments.status)
  valid: { label: "Valid", className: "bg-paddy-50 text-paddy-700" },
  failed_tx: { label: "Failed", className: "bg-khata-50 text-khata-700" },
  cancelled_tx: { label: "Cancelled", className: "bg-sunk text-muted-foreground" },
  // Accounts and crops
  verified: { label: "Verified", className: "bg-paddy-50 text-paddy-700" },
  unverified: { label: "Awaiting verification", className: "bg-turmeric-50 text-turmeric-700" },
  active: { label: "Active", className: "bg-paddy-50 text-paddy-700" },
  inactive: { label: "Inactive", className: "bg-sunk text-muted-foreground" },
  role_user: { label: "Buyer", className: "bg-river-50 text-river-700" },
  role_operator: { label: "Operator", className: "bg-paddy-50 text-paddy-700" },
  role_admin: { label: "Admin", className: "bg-plum-50 text-plum-700" },
} as const;

export type StatusKey = keyof typeof STATUS;

/** Server transaction statuses (VALID | FAILED | CANCELLED) → badge keys. */
export const TRANSACTION_STATUS_KEY: Record<string, StatusKey> = {
  VALID: "valid",
  FAILED: "failed_tx",
  CANCELLED: "cancelled_tx",
};

/** Accepts any server value; unknown values fall back to a neutral badge with the raw text. */
export function statusKey(value: string | null | undefined): StatusKey | null {
  if (!value) return null;
  if (value in TRANSACTION_STATUS_KEY) return TRANSACTION_STATUS_KEY[value]!;
  return value in STATUS ? (value as StatusKey) : null;
}
