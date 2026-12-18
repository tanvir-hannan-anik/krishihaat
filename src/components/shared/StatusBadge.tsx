import { STATUS, statusKey, type StatusKey } from "@/constants/status";
import { cn } from "@/lib/utils";
import { Tx } from "@/i18n/t";

/**
 * Status pill for batches, orders, payments, transactions and accounts (kit "Status badges").
 * Accepts a badge key or any raw server value (`"VALID"`, `"refund_pending"`…).
 */
export function StatusBadge({ status, className }: { status: StatusKey | string | null | undefined; className?: string }) {
  const key = statusKey(status ?? null);
  const def = key ? STATUS[key] : null;
  return (
    <span
      className={cn(
        "inline-flex h-7 w-fit shrink-0 items-center rounded-md px-2.5 text-[13px] font-semibold whitespace-nowrap",
        def?.className ?? "bg-sunk text-muted-foreground",
        className,
      )}
    >
      <Tx>{def?.label ?? String(status ?? "Unknown")}</Tx>
    </span>
  );
}
