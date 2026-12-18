"use client";

import { RotateCw } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Moyna, type MoynaPose } from "@/components/shared/Moyna";
import { Stamp } from "@/components/shared/Stamp";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrderByTran, useVerifyPayment } from "@/features/orders/api";
import { useMyPayments } from "@/features/payments/api";
import { ApiError } from "@/lib/api/errors";
import { formatBDT, formatDate, formatKg } from "@/lib/format";
import { GATEWAY_LABEL, type Order } from "@/types/domain";

/** Which page the gateway callback sent the buyer to (server PAYMENTS.md). */
export type PaymentPage = "success" | "sold-out" | "fail" | "cancel" | "pending";

const MY_ORDERS = "/dashboard/user/orders";

/**
 * /payment/* (Y4, Y5). Reads `?tranId`, loads the buyer's own order and renders what the ORDER
 * says, not what the URL says: a hand-typed /payment/success for an unpaid order shows the real
 * state. The URL only decides between "failed" and "cancelled" wording.
 */
export function PaymentResult({ page }: { page: PaymentPage }) {
  const tranId = useSearchParams().get("tranId");
  const { data: order, isPending, isError, error, refetch } = useOrderByTran(tranId);

  if (!tranId) {
    return (
      <EmptyState
        pose="think"
        title="No order to show"
        description="This page opens after a payment. Your orders are always in your dashboard."
        actions={<Primary href={MY_ORDERS}>Go to My Orders</Primary>}
      />
    );
  }
  if (isPending) return <ResultSkeleton />;
  if (isError) {
    if (error instanceof ApiError && error.status === 404) {
      return (
        <EmptyState
          pose="think"
          title="We couldn't find that order"
          description="It may belong to another account. Your own orders are in your dashboard."
          actions={<Primary href={MY_ORDERS}>Go to My Orders</Primary>}
        />
      );
    }
    if (error instanceof ApiError && error.status === 403) {
      return <EmptyState pose="sorry" title="Only buyer accounts have orders" description={error.message} actions={<Primary href="/dashboard">Go to my dashboard</Primary>} />;
    }
    return <ErrorState error={error} onRetry={() => void refetch()} />;
  }

  if (order.paymentStatus === "paid") return <Paid order={order} />;
  if (order.paymentStatus === "refund_pending") return <SoldOut order={order} />;
  if (order.status === "pending") return <Pending order={order} />;
  return <Failed order={order} cancelled={page === "cancel"} />;
}

function Paid({ order }: { order: Order }) {
  const { data: payments } = useMyPayments();
  const method = payments?.find((p) => p.tranId === order.tranId && p.status === "VALID")?.cardType;
  const rows: [string, ReactNode][] = [
    ["Batch", order.batchTitle],
    ["Farm", order.farmName],
    ["Quantity", formatKg(order.quantityKg)],
    ["Harvest", formatDate(order.harvestDate)],
    ...(method ? ([["Paid with", method]] as [string, ReactNode][]) : []),
    ["Transaction", <span key="t" className="font-mono text-sm break-all">{order.tranId}</span>],
    ["Amount", <strong key="a" className="text-lg text-ink">{formatBDT(order.totalAmount)}</strong>],
  ];

  return (
    <div className="mx-auto flex w-full max-w-4xl items-start justify-center gap-8">
      <section className="khata w-full max-w-xl pt-8 pr-6 pb-8 shadow-lift sm:pr-8" aria-labelledby="paid-title">
        <h1 id="paid-title" className="text-3xl text-ink">
          Payment received
        </h1>
        <p className="mt-2 text-muted-foreground">
          Your {formatKg(order.quantityKg)} of {order.cropName} {order.status === "delivered" ? "were delivered" : "are reserved"}.
        </p>
        <dl className="mt-8 divide-y divide-line/70">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-6 py-2">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="text-right text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <Stamp tone="paddy" className="mt-8 ml-4 text-3xl">
          Paid
        </Stamp>
        <p className="mt-6 text-ink/85">The farm will dispatch after harvest. You&apos;ll see each step in My Orders.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Primary href={MY_ORDERS}>Go to My Orders</Primary>
          <Secondary href="/batches">Keep browsing</Secondary>
        </div>
      </section>
      <Moyna pose="happy" size={150} className="hidden md:block" />
    </div>
  );
}

function Outcome({
  pose,
  title,
  text,
  stamp,
  order,
  actions,
}: {
  pose: MoynaPose;
  title: string;
  text: ReactNode;
  stamp: ReactNode;
  order: Order;
  actions: ReactNode;
}) {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center text-center" aria-labelledby="outcome-title">
      <Moyna pose={pose} size={150} />
      <h1 id="outcome-title" className="mt-8 text-3xl text-ink sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">{text}</p>
      <div className="mt-8">{stamp}</div>
      <p className="mt-8 text-sm text-muted-foreground">
        Order <span className="font-mono">{order.tranId}</span>, {order.batchTitle}, {formatKg(order.quantityKg)}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>
    </section>
  );
}

function SoldOut({ order }: { order: Order }) {
  return (
    <Outcome
      pose="sorry"
      title="Paid, but the batch just sold out"
      text={<>Another buyer took the last kilos a moment before you. Your {formatBDT(order.totalAmount)} is marked for a full refund.</>}
      stamp={<Stamp tone="plum" className="text-2xl">Refund pending</Stamp>}
      order={order}
      actions={
        <>
          <Primary href={MY_ORDERS}>View My Orders</Primary>
          <Secondary href={`/batches/${order.batchId}`}>Back to the batch</Secondary>
        </>
      }
    />
  );
}

function Failed({ order, cancelled }: { order: Order; cancelled: boolean }) {
  return (
    <Outcome
      pose="sorry"
      title={cancelled ? "You cancelled the payment" : "The payment didn't go through"}
      text={
        cancelled
          ? `You left ${GATEWAY_LABEL[order.gateway ?? "sslcommerz"]} before paying. Nothing was charged and no kilos were reserved.`
          : "Your card, wallet or bank declined it, or the payment page timed out. Nothing was charged and no kilos were reserved."
      }
      stamp={<Stamp tone={cancelled ? "muted" : "khata"} className="text-2xl">{cancelled ? "Cancelled" : "Failed"}</Stamp>}
      order={order}
      actions={
        <>
          <Primary href={`/batches/${order.batchId}#reserve`}>Try again</Primary>
          <Secondary href="/batches">Keep browsing</Secondary>
        </>
      }
    />
  );
}

function Pending({ order }: { order: Order }) {
  const verify = useVerifyPayment(order.tranId);
  return (
    <Outcome
      pose="think"
      title="We're still confirming your payment"
      text={`${GATEWAY_LABEL[order.gateway ?? "sslcommerz"]} hasn't confirmed it yet. If money left your account, it will show here once they do.`}
      stamp={<Stamp tone="turmeric" className="text-2xl">Pending</Stamp>}
      order={order}
      actions={
        <>
          <Button
            size="xl"
            disabled={verify.isPending}
            onClick={() =>
              verify.mutate(undefined, {
                onSuccess: (d) =>
                  d.order.paymentStatus === "unpaid"
                    ? toast.info("Still no payment found for this order.")
                    : toast.success("Payment confirmed."),
                onError: (e) => toast.error(e.message),
              })
            }
          >
            <RotateCw className={verify.isPending ? "animate-spin" : undefined} /> {verify.isPending ? "Checking…" : "Check again"}
          </Button>
          <Secondary href={MY_ORDERS}>Go to My Orders</Secondary>
        </>
      }
    />
  );
}

function Primary({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button asChild size="xl">
      <Link href={href}>{children}</Link>
    </Button>
  );
}

function Secondary({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button asChild size="xl" variant="outline-brand">
      <Link href={href}>{children}</Link>
    </Button>
  );
}

export function ResultSkeleton() {
  return (
    <div className="mx-auto w-full max-w-xl space-y-4" role="status" aria-label="Loading your order">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-64 w-full bg-white" />
    </div>
  );
}
