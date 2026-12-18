import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Tx } from "@/i18n/t";

/** White dashboard card with a title row (kit "Recent orders", "Needs you", charts). */
export function Panel({
  title,
  action,
  children,
  className,
  bodyClassName,
  titleId,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  titleId?: string;
}) {
  return (
    <section aria-labelledby={title ? titleId : undefined} className={cn("min-w-0 rounded-lg border border-line bg-white", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6">
          <h2 id={titleId} className="font-display text-xl font-bold text-ink">
            <Tx>{title}</Tx>
          </h2>
          {action && <div className="shrink-0 text-sm">{action}</div>}
        </div>
      )}
      <div className={cn("p-5 sm:p-6", title && "pt-4", bodyClassName)}>{children}</div>
    </section>
  );
}
