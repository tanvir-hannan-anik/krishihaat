import Link from "next/link";
import { cn } from "@/lib/utils";
import { batchQueryString, type BatchQuery } from "../query";
import { N, T } from "@/i18n/t";

/** Every page up to 7 (1 2 3 4 5 6 7); beyond that a window: 1 … 4 5 6 … 12 */
function pageWindow(page: number, totalPages: number): (number | "gap")[] {
  if (totalPages <= 7)
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set(
    [1, totalPages, page - 1, page, page + 1].filter(
      (p) => p >= 1 && p <= totalPages,
    ),
  );
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1]! > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

const box =
  "inline-flex h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition-colors";

/** Server-driven pagination (C3): Previous / page numbers / Next, every link keeps the filters. */
export function Pagination({
  query,
  totalPages,
}: {
  query: BatchQuery;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  const page = Math.min(query.page, totalPages);
  const href = (p: number) =>
    `/batches${batchQueryString({ ...query, page: p })}`;

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex flex-col items-center gap-3"
    >
      <div className="flex flex-wrap items-center justify-center gap-2">
        {page > 1 ? (
          <Link
            href={href(page - 1)}
            scroll
            className={cn(
              box,
              "border-line bg-white px-5 text-ink hover:bg-paddy-50",
            )}
          >
            <T>Previous</T>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              box,
              "border-line bg-white px-5 font-normal text-muted-foreground/60",
            )}
          >
            <T>Previous</T>
          </span>
        )}
        {pageWindow(page, totalPages).map((p, i) =>
          p === "gap" ? (
            <span
              key={`gap-${i}`}
              className="px-1 text-muted-foreground"
              aria-hidden
            >
              …
            </span>
          ) : (
            <Link
              key={p}
              href={href(p)}
              aria-label={`Page ${p}`}
              aria-current={p === page ? "page" : undefined}
              className={cn(
                box,
                p === page
                  ? "border-paddy-800 bg-paddy-800 text-white"
                  : "border-line bg-white text-ink hover:bg-paddy-50",
              )}
            >
              <N>{p}</N>
            </Link>
          ),
        )}
        {page < totalPages ? (
          <Link
            href={href(page + 1)}
            className={cn(
              box,
              "border-line bg-white px-5 text-ink hover:bg-paddy-50",
            )}
          >
            <T>Next</T>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              box,
              "border-line bg-white px-5 font-normal text-muted-foreground/60",
            )}
          >
            <T>Next</T>
          </span>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        <T vars={{ page, total: totalPages }}>{"Page {page} of {total}"}</T>
      </p>
    </nav>
  );
}
