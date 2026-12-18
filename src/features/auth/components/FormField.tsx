import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { T } from "@/i18n/t";

/** Label + control + error line under the field (assignment: show errors under the field). */
export function FormField({
  id,
  label,
  error,
  hint,
  action,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="font-semibold text-ink">
          <T>{label}</T>
        </Label>
        {action}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="flex items-center gap-1.5 text-sm text-khata-700">
          <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
          <T>{error}</T>
        </p>
      ) : (
        hint
      )}
    </div>
  );
}

/** Input with a leading icon, matching the kit's field style. */
export const fieldInputClass =
  "h-12 rounded-lg border-line bg-white text-base text-ink placeholder:text-muted-foreground/70 focus-visible:border-paddy-600 focus-visible:ring-paddy-600/20 aria-invalid:border-khata-600";
