import { MapPin } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import type { Batch } from "@/types/domain";
import { Place, T } from "@/i18n/t";

/**
 * Operator summary (P4). Only verified operators can list a batch (server rule B1), so every
 * batch's group is verified. The operator's e-mail is never sent to the public.
 */
export function OperatorCard({ batch }: { batch: Batch }) {
  return (
    <section aria-label="Farmer group" className="rounded-lg border border-line bg-white p-5">
      <div className="flex items-center gap-3">
        <UserAvatar name={batch.farmName} role="operator" className="size-12" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{batch.farmName}</p>
          <p className="truncate text-sm text-muted-foreground"><T vars={{ name: batch.operatorName }}>{"Run by {name}"}</T></p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <StatusBadge status="verified" className="h-7" />
        <span className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-4" aria-hidden /> <Place>{batch.district}</Place>
        </span>
      </div>
      <p className="mt-3 text-sm text-muted-foreground"><T>Checked by the KrishiHaat team before it could list a batch.</T></p>
    </section>
  );
}
