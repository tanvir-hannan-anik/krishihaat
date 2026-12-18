import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Moyna, type MoynaPose } from "./Moyna";
import { Tx } from "@/i18n/t";

/**
 * Friendly empty / no-results state (kit "Harvest batches, no results"): Moyna, a display
 * heading, one sentence, then up to two actions (primary + outline-brand buttons).
 */
export function EmptyState({
  title,
  description,
  pose = "think",
  actions,
  className,
  compact = false,
}: {
  title: ReactNode;
  description?: ReactNode;
  pose?: MoynaPose;
  actions?: ReactNode;
  className?: string;
  /** Smaller variant for use inside cards and tables. */
  compact?: boolean;
}) {
  return (
    <div className={cn("flex flex-col items-center px-4 text-center", compact ? "py-10" : "py-16", className)}>
      <Moyna pose={pose} size={compact ? 88 : 132} />
      <h2 className={cn("mt-5 font-display font-bold text-ink", compact ? "text-xl" : "text-2xl sm:text-3xl")}><Tx>{title}</Tx></h2>
      {description && <p className="mt-2 max-w-xl text-muted-foreground"><Tx>{description}</Tx></p>}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
