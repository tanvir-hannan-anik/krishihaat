"use client";

import { MapPin } from "lucide-react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DISTRICTS_BY_DIVISION } from "@/constants/districts";
import { fieldInputClass } from "@/features/auth/components/FormField";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/t";

/** The 64 districts grouped by division, in the kit's field style (pin icon, 48 px). */
export function DistrictSelect({
  id,
  value,
  onChange,
  onBlur,
  invalid,
  disabled,
}: {
  id: string;
  value: string | undefined;
  onChange: (value: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
  disabled?: boolean;
}) {
  const { t, place } = useT();
  return (
    <Select value={value || undefined} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger id={id} onBlur={onBlur} aria-invalid={invalid} className={cn(fieldInputClass, "h-12! w-full")}>
        <span className="flex min-w-0 items-center gap-2.5">
          <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <SelectValue placeholder={t("Choose a district")} />
        </span>
      </SelectTrigger>
      <SelectContent position="popper" className="max-h-72">
        {Object.entries(DISTRICTS_BY_DIVISION).map(([division, districts]) => (
          <SelectGroup key={division}>
            <SelectLabel>{t("{d} division", { d: division })}</SelectLabel>
            {districts.map((d) => (
              <SelectItem key={d} value={d}>
                {place(d)}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
