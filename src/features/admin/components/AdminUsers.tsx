"use client";

import { DataTable, TableSkeleton } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterChips, useChipValue } from "@/components/shared/FilterChips";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { asRole } from "@/constants/routes";
import type { AdminUser } from "@/types/domain";
import { useAdminUsers } from "../api";
import { VerifyButton } from "./VerifyButton";
import { useT } from "@/i18n/t";

const FILTERS: { value: string; label: string; match: (u: AdminUser) => boolean }[] = [
  { value: "all", label: "Everyone", match: () => true },
  { value: "user", label: "Buyers", match: (u) => asRole(u.role) === "user" },
  { value: "operator", label: "Operators", match: (u) => u.role === "operator" },
  { value: "admin", label: "Admins", match: (u) => u.role === "admin" },
  { value: "waiting", label: "Waiting", match: (u) => u.role === "operator" && !u.isVerified },
];

/** /dashboard/admin/users (M3): every account; verify or unverify operators. Roles are never changed here. */
export function AdminUsers() {
  const { data: users, isPending, isError, error, refetch } = useAdminUsers();
  const chips = FILTERS.map((f) => ({ value: f.value, label: f.label, count: users?.filter(f.match).length }));
  const value = useChipValue(chips);
  const filter = FILTERS.find((f) => f.value === value)!;
  const rows = (users ?? []).filter(filter.match);
  const { t, date, place } = useT();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={DASHBOARD_EYEBROW.admin} title="Users" />
      <FilterChips chips={chips} label="Filter users" />
      {isPending ? (
        <TableSkeleton />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : rows.length === 0 ? (
        <section className="rounded-lg border border-line bg-white">
          <EmptyState compact pose="happy" title={value === "waiting" ? "Nobody is waiting" : "No accounts here"} description={value === "waiting" ? "Every operator has been checked." : undefined} />
        </section>
      ) : (
        <DataTable
          caption="User accounts"
          rows={rows}
          rowKey={(u) => u._id}
          card={(u) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <Person user={u} />
                <StatusBadge status={`role_${asRole(u.role)}`} />
              </div>
              <p className="text-sm text-muted-foreground">
                {u.district ? place(u.district) : t("No district")} · {t("joined {date}", { date: date(u.createdAt) })}
              </p>
              {u.role === "operator" && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <StatusBadge status={u.isVerified ? "verified" : "unverified"} />
                  <VerifyButton user={u} size="default" />
                </div>
              )}
            </div>
          )}
          columns={[
            { key: "person", header: "Person", cell: (u) => <Person user={u} /> },
            { key: "role", header: "Role", cell: (u) => <StatusBadge status={`role_${asRole(u.role)}`} /> },
            { key: "district", header: "District", cell: (u) => (u.district ? place(u.district) : <span className="text-muted-foreground">{t("Not set")}</span>) },
            { key: "joined", header: "Joined", cell: (u) => <span className="whitespace-nowrap">{date(u.createdAt)}</span> },
            { key: "status", header: "Status", cell: (u) => (u.role === "operator" ? <StatusBadge status={u.isVerified ? "verified" : "unverified"} /> : <span className="text-muted-foreground">-</span>) },
            { key: "action", header: <span className="sr-only">{t("Actions")}</span>, align: "right", cell: (u) => (u.role === "operator" ? <VerifyButton user={u} /> : null) },
          ]}
        />
      )}
    </div>
  );
}

function Person({ user }: { user: AdminUser }) {
  return (
    <div className="flex min-w-0 items-center gap-3 text-left">
      <UserAvatar name={user.name} image={user.image} role={asRole(user.role)} />
      <div className="min-w-0">
        <p className="truncate font-semibold text-ink">{user.name}</p>
        <p className="truncate text-[13px] text-muted-foreground">{user.role === "operator" && user.farmName ? `${user.farmName} · ${user.email}` : user.email}</p>
      </div>
    </div>
  );
}
