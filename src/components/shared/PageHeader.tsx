import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Tx } from "@/i18n/t";

/**
 * Page title block used on every page (UI1 consistent headings): small eyebrow
 * ("Buyer dashboard" / breadcrumb), a display-font title, optional description and actions.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  size = "dashboard",
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** "page" = large public-page title (kit /batches), "dashboard" = dashboard title. */
  size?: "page" | "dashboard";
  className?: string;
}) {
  return (
    <header className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="min-w-0">
        {eyebrow && <p className="text-sm text-muted-foreground"><Tx>{eyebrow}</Tx></p>}
        <h1
          className={cn(
            "mt-1 font-display font-bold tracking-tight text-ink",
            size === "page" ? "text-4xl sm:text-5xl lg:text-6xl" : "text-3xl sm:text-4xl",
          )}
        >
          <Tx>{title}</Tx>
        </h1>
        {description && <p className="mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg"><Tx>{description}</Tx></p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
