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
import { useT } from "@/i18n/t";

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
  const { t, n, lang } = useT();
  const loc = lang === "bn" ? "bn-BD" : "en-GB";
  const monthLabel = new Intl.DateTimeFormat(loc, { month: "short", timeZone: "UTC" });
  const monthYear = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <>
      <StatStrip
        stats={[
          { label: "Users", value: stats.totalUsers.toLocaleString("en-IN"), hint: t("{b} buyers · {a} admins", { b: stats.totalBuyers, a: stats.totalAdmins }) },
          {
            label: "Operators",
            value: stats.totalOperators.toLocaleString("en-IN"),
            hint: stats.pendingOperators ? t("{n} waiting to be verified", { n: stats.pendingOperators }) : "All verified",
            tone: stats.pendingOperators ? "warn" : "good",
          },
          { label: "Batches", value: stats.totalBatches.toLocaleString("en-IN"), hint: t("{n} open right now", { n: stats.batchesByStatus.open ?? 0 }) },
          {
            label: "Revenue",
            value: formatBDT(stats.totalRevenue),
            hint: stats.refundPendingAmount ? t("{amount} refund pending", { amount: n(formatBDT(stats.refundPendingAmount)) }) : t("{n} paid orders", { n: stats.paidOrders }),
            tone: stats.refundPendingAmount ? "warn" : "default",
          },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Panel title="Revenue by crop category" titleId="rev-title" action={<span className="text-muted-foreground">{t("Paid orders")}</span>}>
          <BarChart
            caption="Revenue by crop category"
            valueLabel="Revenue"
            format={formatBDT}
            data={stats.charts.revenueByCategory.map((c) => ({
              label: t(c.category),
              value: c.revenue,
              hint: n(`${t("{n} orders", { n: c.orders })} · ${formatKg(c.kgSold)}`),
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
              {t("{from} to {to}", { from: monthYear.format(toMonth(months[0]!.month)), to: monthYear.format(toMonth(months[months.length - 1]!.month)) })}
            </span>
          )
        }
      >
        <AreaChart
          caption="Paid orders per month"
          valueLabel="Orders"
          format={(v) => t("{n} orders", { n: v })}
          data={months.map((m) => ({ label: monthLabel.format(toMonth(m.month)), value: m.orders, hint: n(`${formatBDT(m.revenue)} · ${formatKg(m.kgSold)}`) }))}
        />
      </Panel>
    </>
  );
}

function WaitingOperators() {
  const { data: users, isPending, isError, error, refetch } = useAdminUsers();
  const waiting = (users ?? []).filter((u) => u.role === "operator" && !u.isVerified);
  const { t } = useT();
  return (
    <Panel
      title="Waiting to be verified"
      titleId="waiting-title"
      action={
        waiting.length > 4 && (
          <Link href="/dashboard/admin/users?status=waiting" className="font-semibold text-paddy-800 hover:underline">
            {t("See all {n}", { n: waiting.length })}
          </Link>
        )
      }
    >
      {isPending ? (
        <Skeleton className="h-48 w-full" />
      ) : isError ? (
        <ErrorState compact error={error} onRetry={() => void refetch()} />
      ) : waiting.length === 0 ? (
        <p className="text-muted-foreground">{t("No operator is waiting. New farm groups appear here when they sign up.")}</p>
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
