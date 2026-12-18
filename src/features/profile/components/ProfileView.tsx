"use client";

import { BadgeCheck, Clock, Lock, TriangleAlert } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ROLE_LABEL } from "@/constants/routes";
import { useMe } from "@/features/user/api";

/**
 * /dashboard/profile (every role). Reads the caller's own record from GET /api/users/me, so it
 * always shows the server's truth for role and verification. Email, role and verification are
 * locked: the server rejects any attempt to change them (403 FORBIDDEN_FIELD). The edit form for
 * name, photo, phone, district, address and farm name is added in the profile segment.
 */
export function ProfileView() {
  const { data: me, isPending, isError, error } = useMe();

  if (isPending) return <Skeleton className="h-64 w-full" />;
  if (isError)
    return (
      <p role="alert" className="flex items-center gap-2 rounded-lg border border-khata-300 bg-khata-50 p-4 text-khata-700">
        <TriangleAlert className="size-5" /> {error.message}
      </p>
    );

  return (
    <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-line">
      <h1 className="font-display text-3xl font-bold text-ink">My profile</h1>
      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
        <Field label="Name" value={me.name} />
        <Field label="Email" value={me.email} locked />
        <Field label="Account type" value={ROLE_LABEL[me.role]} locked />
        {me.role === "operator" && (
          <div>
            <dt className="flex items-center gap-1 text-muted-foreground">
              Verification <Lock className="size-3" aria-label="Managed by the admin" />
            </dt>
            <dd className="mt-1 flex items-center gap-1 font-medium">
              {me.isVerified ? (
                <span className="flex items-center gap-1 text-paddy-700"><BadgeCheck className="size-4" /> Verified</span>
              ) : (
                <span className="flex items-center gap-1 text-turmeric-700"><Clock className="size-4" /> Pending admin verification</span>
              )}
            </dd>
          </div>
        )}
        <Field label="Phone" value={me.phone} />
        <Field label="District" value={me.district} />
        <Field label="Address" value={me.address} />
        {me.role === "operator" && <Field label="Farm / group" value={me.farmName} />}
      </dl>
      <p className="mt-6 text-sm text-muted-foreground">
        Email, account type and verification are managed by KrishiHaat and can&apos;t be changed here.
      </p>
    </section>
  );
}

function Field({ label, value, locked }: { label: string; value?: string | null; locked?: boolean }) {
  return (
    <div>
      <dt className="flex items-center gap-1 text-muted-foreground">
        {label} {locked && <Lock className="size-3" aria-label="Can't be changed" />}
      </dt>
      <dd className="mt-1 font-medium text-ink">{value || "Not set"}</dd>
    </div>
  );
}
