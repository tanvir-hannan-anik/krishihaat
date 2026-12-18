"use client";

import { Lock, Plus } from "lucide-react";
import Link from "next/link";
import { BarChart } from "@/components/shared/charts/BarChart";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { StatStrip, StatStripSkeleton, type Stat } from "@/components/shared/StatStrip";
import { Thumb } from "@/components/shared/Thumb";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { useNow } from "@/hooks/useNow";
import { daysUntil, formatBDT, formatKg } from "@/lib/format";
import type { OperatorStats, OwnBatch } from "@/types/domain";
import { useMyBatches, useOperatorStats } from "../api";
import { useOperatorAccess } from "../useOperatorAccess";
import { StatusAction } from "./BatchActions";
import { VerificationBanner } from "./VerificationBanner";
import { useT } from "@/i18n/t";

/**
 * /dashboard/operator (O1). Figures come from GET /operator/stats (server aggregations, verified
 * operators only); the chart uses each batch's server-computed soldKg from GET /batches/mine.
 */
export function OperatorOverview() {
  const access = useOperatorAccess();
  const batches = useMyBatches();
  const stats = useOperatorStats(access.isVerified);
  const first = access.me?.name.split(" ")[0];
  const { t } = useT();

  if (access.isError) return <ErrorState error={access.error} onRetry={() => void access.refetch()} />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={DASHBOARD_EYEBROW.operator}
        title={access.isVerified ? (access.me?.farmName ?? t("Your farm group")) : first ? t("Welcome, {name}", { name: first }) : t("Welcome")}
        actions={
          access.isVerified && (
            <Button asChild size="lg">
              <Link href="/dashboard/operator/add-batch">
                <Plus /> {t("Add a batch")}
              </Link>
            </Button>
          )
        }
      />
      {access.isPending ? (
        <>
          <StatStripSkeleton />
          <Skeleton className="h-80 w-full rounded-lg" />
        </>
      ) : (
        <>
          {!access.isVerified && <VerificationBanner phone={access.me?.phone} />}
          <Figures verified={access.isVerified} stats={stats.data} loading={access.isVerified && stats.isPending} error={stats.isError ? stats : null} />
          {batches.isPending ? (
            <Skeleton className="h-80 w-full rounded-lg" />
          ) : batches.isError ? (
            <ErrorState error={batches.error} onRetry={() => void batches.refetch()} />
          ) : (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
              <KilosChart batches={batches.data} verified={access.isVerified} />
              <NeedsYou batches={batches.data} verified={access.isVerified} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Figures({
  verified,
  stats,
  loading,
  error,
}: {
  verified: boolean;
  stats?: OperatorStats;
  loading: boolean;
  error: { error: unknown; refetch: () => unknown } | null;
}) {
  const { t, n } = useT();
  if (loading) return <StatStripSkeleton />;
  if (error) return <ErrorState compact error={error.error} onRetry={() => void error.refetch()} title="Your figures didn't load" />;
  const locked = !verified || !stats;
  const items: Stat[] = locked
    ? [
        { label: "Batches listed", value: 0, hint: "After verification" },
        { label: "Open now", value: 0, hint: "After verification" },
        { label: "Kilos sold", value: formatKg(0), hint: "After verification" },
        { label: "Revenue", value: formatBDT(0), hint: "Paid orders only" },
      ]
    : [
        { label: "Batches listed", value: stats.totalBatches, hint: t(stats.paidOrders === 1 ? "{n} paid order" : "{n} paid orders", { n: stats.paidOrders }) },
        { label: "Open now", value: stats.openBatches, hint: t("{n} on the way", { n: stats.batchesByStatus.dispatched ?? 0 }) },
        { label: "Kilos sold", value: formatKg(stats.totalKgSold), hint: "Paid orders", tone: "good" },
        {
          label: "Revenue",
          value: formatBDT(stats.totalRevenue),
          hint: stats.refundPendingAmount > 0 ? t("{amount} refund pending", { amount: n(formatBDT(stats.refundPendingAmount)) }) : "Paid orders only",
          tone: stats.refundPendingAmount > 0 ? "warn" : "default",
        },
      ];
  return <StatStrip stats={items} />;
}

function KilosChart({ batches, verified }: { batches: OwnBatch[]; verified: boolean }) {
  // Newest eight batches, shown oldest → newest so the chart reads left to right in time.
  const recent = batches.slice(0, 8).reverse();
  const { t, n } = useT();
  return (
    <Panel title="Kilos sold per batch" titleId="kilos-title" action={<span className="text-muted-foreground">{t("Latest {n} batches", { n: recent.length })}</span>}>
      {recent.length === 0 ? (
        <EmptyState
          compact
          pose="sleep"
          title="Your first batch will show here"
          actions={
            verified ? (
              <Button asChild size="lg">
                <Link href="/dashboard/operator/add-batch">
                  <Plus /> {t("Add a batch")}
                </Link>
              </Button>
            ) : (
              <Button size="lg" variant="secondary" disabled>
                <Lock /> {t("Add a batch")}
              </Button>
            )
          }
        />
      ) : (
        <BarChart
          caption="Kilos sold for each of your latest batches"
          valueLabel="Kilos sold"
          format={formatKg}
          data={recent.map((b) => ({ label: b.cropName, value: b.soldKg, hint: `${b.title} · ${n(t("{a} of {b}", { a: formatKg(b.soldKg), b: formatKg(b.totalKg) }))}` }))}
        />
      )}
    </Panel>
  );
}

/** Batches that need a status move: open ones whose harvest is close or passed, and dispatched ones. */
function NeedsYou({ batches, verified }: { batches: OwnBatch[]; verified: boolean }) {
  const now = useNow();
  const due = batches
    .filter((b) => b.status === "dispatched" || (b.status === "open" && now > 0 && daysUntil(b.harvestDate, now) <= 7))
    .sort((a, b) => a.harvestDate.localeCompare(b.harvestDate))
    .slice(0, 4);
  const { t, n, date } = useT();

  return (
    <Panel title="Needs you" titleId="needs-title">
      {!verified ? (
        <p className="text-muted-foreground">{t("Once you're verified you can list harvest batches, see who reserved them, and dispatch orders.")}</p>
      ) : due.length === 0 ? (
        <p className="text-muted-foreground">{t("Nothing needs you right now. Batches show up here a week before harvest day and after you dispatch them.")}</p>
      ) : (
        <ul className="divide-y divide-line">
          {due.map((b) => {
            const days = daysUntil(b.harvestDate, now);
            return (
              <li key={b._id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <Thumb src={b.image} className="size-16" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{b.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {b.status === "dispatched"
                      ? t("Dispatched · harvest {date}", { date: date(b.harvestDate) })
                      : days <= 0
                        ? t("Harvest day passed · {kg} sold", { kg: n(formatKg(b.soldKg)) })
                        : t("Harvest in {n} days · {kg} sold", { n: days, kg: n(formatKg(b.soldKg)) })}
                  </p>
                  <div className="mt-2">
                    <StatusAction batch={b} to={b.status === "dispatched" ? "delivered" : "dispatched"} verified={verified} size="default" />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
