"use client";

import { BadgeCheck, Clock, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { ROLE_LABEL } from "@/constants/routes";
import { useMe } from "@/features/user/api";

/**
 * Placeholder dashboard content for Segment 4. It proves the full API path:
 * session cookie → /api/auth/token (JWT) → Bearer call to Express → profile from MongoDB.
 */
export function WelcomeCard() {
  const { data: me, isPending, isError, error } = useMe();

  if (isPending) return <Skeleton className="h-40 w-full" />;
  if (isError)
    return (
      <p role="alert" className="flex items-center gap-2 rounded-lg border border-khata-300 bg-khata-50 p-4 text-khata-700">
        <TriangleAlert className="size-5" /> {error.message}
      </p>
    );

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={DASHBOARD_EYEBROW[me.role]} title={`Hello, ${me.name.split(" ")[0]}`} />
      {me.role === "operator" && !me.isVerified && (
        <p className="flex gap-2 rounded-lg border border-turmeric-300 bg-turmeric-50 p-4 text-ink">
          <Clock className="mt-0.5 size-5 shrink-0 text-turmeric-700" aria-hidden />
          Your account is pending admin verification. You cannot create batches until your account is verified.
        </p>
      )}
      <div className="rounded-lg border border-line bg-white p-6">
        <p className="text-sm text-muted-foreground">Signed in as {ROLE_LABEL[me.role]}</p>
        <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
          <Row label="Email" value={me.email} />
          <Row label="Phone" value={me.phone} />
          <Row label="District" value={me.district} />
          <Row label="Farm / group" value={me.farmName} />
          {me.role === "operator" && me.isVerified && (
            <div className="flex items-center gap-1 text-paddy-700">
              <BadgeCheck className="size-4" /> Verified operator
            </div>
          )}
        </dl>
        <p className="mt-6 text-sm text-muted-foreground">Your full dashboard arrives in a later segment.</p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt className="inline text-muted-foreground">{label}: </dt>
      <dd className="inline text-ink">{value}</dd>
    </div>
  );
}
