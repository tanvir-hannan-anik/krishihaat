import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PASSWORD_RULES } from "../schemas";
import { T } from "@/i18n/t";

/** Live password rules (✓ / ✗) under the password field, as in the kit's register screen. */
export function PasswordChecklist({ value }: { value: string }) {
  return (
    <ul className="grid grid-cols-1 gap-1 pt-1 text-sm sm:grid-cols-3" aria-label="Password requirements">
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(value);
        return (
          <li key={rule.id} className={cn("flex items-center gap-1.5", ok ? "text-paddy-700" : value ? "text-khata-700" : "text-muted-foreground")}>
            {ok ? <Check className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
            <span><T>{rule.label}</T></span>
            <span className="sr-only">{ok ? "met" : "not met"}</span>
          </li>
        );
      })}
    </ul>
  );
}
