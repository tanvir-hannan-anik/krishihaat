"use client";

import Link from "next/link";
import { AreaChart } from "@/components/shared/charts/AreaChart";
import { BarChart } from "@/components/shared/charts/BarChart";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { StatStrip, StatStripSkeleton } from "@/components/shared/StatStrip";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Skeleton } from "@/components/ui/skeleton";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { formatBDT, formatKg } from "@/lib/format";
import type { AdminStats } from "@/types/domain";
import { useAdminStats, useAdminUsers } from "../api";
import { VerifyButton } from "./VerifyButton";

const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const toMonth = (ym: string) => new Date(`${ym}-01T00:00:00Z`);

/** /dashboard/admin (M1): every figure and both chart series come from GET /admin/stats. */
export function AdminOverview() {
  const { data, isPending, isError, error, refetch } = useAdminStats();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow={DASHBOARD_EYEBROW.admin} title="Platform overview" />
      {isPending ? (
        <>
          <StatStripSkeleton />
          <Skeleton className="h-96 w-full rounded-lg" />
        </>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <Overview stats={data} />
      )}
    </div>
  );
}

function Overview({ stats }: { stats: AdminStats }) {
  const months = stats.charts.ordersPerMonth;
  return (
    <>
      <StatStrip
        stats={[
          { label: "Users", value: stats.totalUsers.toLocaleString("en-IN"), hint: `${stats.totalBuyers} ${stats.totalBuyers === 1 ? "buyer" : "buyers"} · ${stats.totalAdmins} ${stats.totalAdmins === 1 ? "admin" : "admins"}` },
          {
            label: "Operators",
            value: stats.totalOperators.toLocaleString("en-IN"),
            hint: stats.pendingOperators ? `${stats.pendingOperators} waiting to be verified` : "All verified",
            tone: stats.pendingOperators ? "warn" : "good",
          },
          { label: "Batches", value: stats.totalBatches.toLocaleString("en-IN"), hint: `${stats.batchesByStatus.open ?? 0} open right now` },
          {
            label: "Revenue",
            value: formatBDT(stats.totalRevenue),
            hint: stats.refundPendingAmount ? `${formatBDT(stats.refundPendingAmount)} refund pending` : `${stats.paidOrders} paid orders`,
            tone: stats.refundPendingAmount ? "warn" : "default",
          },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Panel title="Revenue by crop category" titleId="rev-title" action={<span className="text-muted-foreground">Paid orders</span>}>
          <BarChart
            caption="Revenue by crop category"
            valueLabel="Revenue"
            format={formatBDT}
            data={stats.charts.revenueByCategory.map((c) => ({
              label: c.category,
              value: c.revenue,
              hint: `${c.orders} ${c.orders === 1 ? "order" : "orders"} · ${formatKg(c.kgSold)}`,
            }))}
          />
        </Panel>
        <WaitingOperators />
      </div>

      <Panel
        title="Orders per month"
        titleId="orders-title"
        action={
          months.length > 0 && (
            <span className="text-muted-foreground">
              {monthYear.format(toMonth(months[0]!.month))} to {monthYear.format(toMonth(months[months.length - 1]!.month))}
            </span>
          )
        }
      >
        <AreaChart
          caption="Paid orders per month"
          valueLabel="Orders"
          format={(n) => `${n.toLocaleString("en-IN")} ${n === 1 ? "order" : "orders"}`}
          data={months.map((m) => ({ label: monthLabel.format(toMonth(m.month)), value: m.orders, hint: `${formatBDT(m.revenue)} · ${formatKg(m.kgSold)}` }))}
        />
      </Panel>
    </>
  );
}

function WaitingOperators() {
  const { data: users, isPending, isError, error, refetch } = useAdminUsers();
  const waiting = (users ?? []).filter((u) => u.role === "operator" && !u.isVerified);
  return (
    <Panel
      title="Waiting to be verified"
      titleId="waiting-title"
      action={
        waiting.length > 4 && (
          <Link href="/dashboard/admin/users?status=waiting" className="font-semibold text-paddy-800 hover:underline">
            See all {waiting.length}
          </Link>
        )
      }
    >
      {isPending ? (
        <Skeleton className="h-48 w-full" />
      ) : isError ? (
        <ErrorState compact error={error} onRetry={() => void refetch()} />
      ) : waiting.length === 0 ? (
        <p className="text-muted-foreground">No operator is waiting. New farm groups appear here when they sign up.</p>
      ) : (
        <ul className="divide-y divide-line">
          {waiting.slice(0, 4).map((u) => (
            <li key={u._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <UserAvatar name={u.name} image={u.image} role="operator" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{u.name}</p>
                <p className="truncate text-sm text-muted-foreground">{u.farmName || u.email}</p>
              </div>
              <VerifyButton user={u} size="default" />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
