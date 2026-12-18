import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import type { Role } from "@/types/auth";

/**
 * Body for dashboard routes whose feature arrives in a later segment. The route, its role gate
 * and the sidebar entry are real; only the content is pending.
 */
export function DashboardPlaceholder({ role, title, description }: { role: Role; title: string; description: string }) {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow={DASHBOARD_EYEBROW[role]} title={title} />
      <section className="rounded-lg border border-line bg-white">
        <EmptyState compact pose="sleep" title="Almost ready" description={description} />
      </section>
    </div>
  );
}
