import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Tx } from "@/i18n/t";

export type Column<T> = {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  align?: "left" | "right";
  className?: string;
  /** Hide this column in the default phone card (it is shown elsewhere in the card). */
  hideOnCard?: boolean;
};

/**
 * Kit dashboard table: header row in muted semibold, rows split by thin rules. From `md` up it is a
 * real <table> (scrolls sideways inside its card if needed); below `md` each row becomes a card
 * (kit M5), either from `card(row)` or a label/value list of the columns.
 */
export function DataTable<T>({
  rows,
  columns,
  rowKey,
  caption,
  card,
  footer,
  className,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  caption: string;
  card?: (row: T) => ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      {/* `relative` keeps sr-only and absolute children inside the scroll box (no page-wide overflow). */}
      <div className="relative hidden overflow-x-auto rounded-lg border border-line bg-white md:block">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only"><Tx>{caption}</Tx></caption>
          <thead>
            <tr className="border-b border-line text-left text-[13px] text-muted-foreground">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn("px-4 py-3.5 font-semibold first:pl-6 last:pr-6", c.align === "right" && "text-right", c.className)}>
                  <Tx>{c.header}</Tx>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="border-b border-line/70 last:border-0">
                {columns.map((c) => (
                  <td key={c.key} className={cn("px-4 py-3 align-middle text-ink first:pl-6 last:pr-6", c.align === "right" && "text-right tabular-nums", c.className)}>
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden" aria-label={caption}>
        {rows.map((row) => (
          <li key={rowKey(row)} className="rounded-lg border border-line bg-white p-4">
            {card ? (
              card(row)
            ) : (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                {columns
                  .filter((c) => !c.hideOnCard)
                  .map((c) => (
                    <div key={c.key} className="contents">
                      <dt className="text-muted-foreground"><Tx>{c.header}</Tx></dt>
                      <dd className="min-w-0 text-right text-ink">{c.cell(row)}</dd>
                    </div>
                  ))}
              </dl>
            )}
          </li>
        ))}
      </ul>
      {footer && <div className="mt-3 text-sm text-muted-foreground"><Tx>{footer}</Tx></div>}
    </div>
  );
}

/** Loading rows for a DataTable-shaped card. */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-lg border border-line bg-white p-6" aria-hidden>
      <div className="h-4 w-1/3 animate-pulse rounded bg-sunk" />
      <div className="mt-6 space-y-5">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="size-11 shrink-0 animate-pulse rounded-md bg-sunk" />
            <div className="h-4 flex-1 animate-pulse rounded bg-sunk" />
            <div className="hidden h-4 w-24 animate-pulse rounded bg-sunk sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}
