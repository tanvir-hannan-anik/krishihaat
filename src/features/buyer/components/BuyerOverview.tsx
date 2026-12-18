"use client";

import { CreditCard, Truck } from "lucide-react";
import Link from "next/link";
import { DataTable } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { StatStrip, StatStripSkeleton } from "@/components/shared/StatStrip";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Thumb } from "@/components/shared/Thumb";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { useMyOrders } from "@/features/orders/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { formatBDT, formatKg } from "@/lib/format";
import type { Order } from "@/types/domain";
import { buyerStats } from "../stats";
import { OrderBatchCell, OrderCard } from "./OrderBits";
import { useT } from "@/i18n/t";

/** /dashboard/user (U1): four figures, recent orders, what is coming, unfinished payments. */
export function BuyerOverview() {
  const { user } = useCurrentUser();
  const { data: orders, isPending, isError, error, refetch } = useMyOrders();
  const first = user?.name?.split(" ")[0];
  const { t } = useT();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={DASHBOARD_EYEBROW.user} title={first ? t("Welcome back, {name}", { name: first }) : t("Your dashboard")} />
      {isPending ? (
        <>
          <StatStripSkeleton />
          <Skeleton className="h-80 w-full rounded-lg" />
        </>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <Overview orders={orders} />
      )}
    </div>
  );
}

function Overview({ orders }: { orders: Order[] }) {
  const s = buyerStats(orders);
  const { t, n, date } = useT();
  const coming = orders
    .filter((o) => o.status === "confirmed" || o.status === "dispatched")
    .sort((a, b) => a.harvestDate.localeCompare(b.harvestDate))
    .slice(0, 4);
  const unpaid = orders.filter((o) => o.status === "pending" && o.paymentStatus === "unpaid");

  return (
    <>
      <StatStrip
        stats={[
          { label: "Total orders", value: s.totalOrders, hint: "Every order you placed" },
          { label: "Active orders", value: s.activeOrders, hint: "Confirmed or on the way" },
          { label: "Kilos bought", value: formatKg(s.totalKg), hint: s.farms ? t(s.farms === 1 ? "From {n} farm" : "From {n} farms", { n: s.farms }) : "None yet" },
          { label: "Total spent", value: formatBDT(s.totalSpent), hint: "Paid orders only" },
        ]}
      />

      {orders.length === 0 ? (
        <Panel>
          <EmptyState
            compact
            pose="hello"
            title="No orders yet"
            description="Reserve kilos from an open batch and it will show up here."
            actions={
              <Button asChild size="lg">
                <Link href="/batches">{t("Browse harvests")}</Link>
              </Button>
            }
          />
        </Panel>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <section aria-labelledby="recent-title" className="min-w-0">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="recent-title" className="font-display text-xl font-bold text-ink">
                {t("Recent orders")}
              </h2>
              <Link href="/dashboard/user/orders" className="text-sm font-semibold text-paddy-800 hover:underline">
                {t("View all")}
              </Link>
            </div>
            <DataTable
              caption="Your five most recent orders"
              rows={orders.slice(0, 5)}
              rowKey={(o) => o._id}
              card={(o) => <OrderCard order={o} />}
              columns={[
                { key: "batch", header: "Batch", cell: (o) => <OrderBatchCell order={o} /> },
                { key: "kg", header: "Kg", align: "right", cell: (o) => n(formatKg(o.quantityKg)) },
                { key: "total", header: "Total", align: "right", cell: (o) => n(formatBDT(o.totalAmount)) },
                { key: "order", header: "Order", cell: (o) => <StatusBadge status={o.status} /> },
                { key: "payment", header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} /> },
              ]}
            />
          </section>

          <Panel title="Coming to you" titleId="coming-title">
            {coming.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("Nothing on the way right now. Confirmed orders appear here until they reach you.")}</p>
            ) : (
              <ul className="divide-y divide-line">
                {coming.map((o) => (
                  <li key={o._id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                    <Thumb src={o.image} className="size-16" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">
                        {o.cropName}, {n(formatKg(o.quantityKg))}
                      </p>
                      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        {o.status === "dispatched" ? (
                          <>
                            <Truck className="size-3.5" aria-hidden /> {t("On the way")}
                          </>
                        ) : (
                          <>{t("Harvest on {date}", { date: date(o.harvestDate) })}</>
                        )}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {unpaid.length > 0 && (
              <div role="status" className="mt-5 rounded-lg bg-khata-50 p-4 text-sm">
                <p className="flex items-center gap-2 font-semibold text-khata-700">
                  <CreditCard className="size-4" aria-hidden />
                  {unpaid.length === 1 ? t("Payment for {crop} didn't finish", { crop: unpaid[0]!.cropName }) : t("{n} payments didn't finish", { n: unpaid.length })}
                </p>
                <p className="mt-1 text-khata-700/90">{t("Nothing is reserved until a payment goes through. Check it, or order again.")}</p>
                <Link href={`/payment/pending?tranId=${encodeURIComponent(unpaid[0]!.tranId)}`} className="mt-2 inline-block font-semibold text-khata-700 underline underline-offset-4">
                  {t("Check payment")}
                </Link>
              </div>
            )}
          </Panel>
        </div>
      )}
    </>
  );
}
