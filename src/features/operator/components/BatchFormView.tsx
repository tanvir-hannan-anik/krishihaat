"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { useMyBatches } from "../api";
import { useOperatorAccess } from "../useOperatorAccess";
import { BatchForm } from "./BatchForm";
import { VerificationBanner } from "./VerificationBanner";
import { T } from "@/i18n/t";

const FormSkeleton = () => <Skeleton className="h-[640px] w-full rounded-lg" />;

/** /dashboard/operator/add-batch: verified operators only (the server returns 403 otherwise). */
export function AddBatchView() {
  const access = useOperatorAccess();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow={DASHBOARD_EYEBROW.operator} title="Add a batch" />
      {access.isPending ? (
        <FormSkeleton />
      ) : access.isError ? (
        <ErrorState error={access.error} onRetry={() => void access.refetch()} />
      ) : !access.isVerified ? (
        <>
          <VerificationBanner phone={access.me?.phone} />
          <section className="rounded-lg border border-line bg-white">
            <EmptyState compact pose="sleep" title="Listing opens after verification" description="An admin checks every farm group before it can list a batch. You'll be able to add one here as soon as you're verified." />
          </section>
        </>
      ) : (
        <BatchForm me={access.me!} />
      )}
    </div>
  );
}

/** /dashboard/operator/my-batches/[id]/edit: the operator's own open batch. */
export function EditBatchView() {
  const { id } = useParams<{ id: string }>();
  const access = useOperatorAccess();
  const batches = useMyBatches();
  const batch = batches.data?.find((b) => b._id === id);

  let body: React.ReactNode;
  if (access.isPending || batches.isPending) body = <FormSkeleton />;
  else if (access.isError || batches.isError)
    body = <ErrorState error={access.error ?? batches.error} onRetry={() => void (access.isError ? access.refetch() : batches.refetch())} />;
  else if (!access.isVerified) body = <VerificationBanner phone={access.me?.phone} />;
  else if (!batch)
    body = (
      <section className="rounded-lg border border-line bg-white">
        <EmptyState compact pose="sorry" title="We couldn't find that batch" description="It isn't one of your batches, or it was deleted." actions={<BackButton />} />
      </section>
    );
  else if (batch.status !== "open")
    body = (
      <section className="rounded-lg border border-line bg-white">
        <EmptyState compact title="This batch can't be edited" description={<T vars={{ s: batch.status }}>{"It is {s}. Only open batches can be changed."}</T>} actions={<BackButton />} />
      </section>
    );
  else body = <BatchForm me={access.me!} batch={batch} />;

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs items={[{ label: "My batches", href: "/dashboard/operator/my-batches" }, { label: batch?.title ?? "Edit" }]} />
        <PageHeader title="Edit batch" className="mt-2" />
      </div>
      {body}
    </div>
  );
}

function BackButton() {
  return (
    <Button asChild variant="outline-brand" size="lg">
      <Link href="/dashboard/operator/my-batches"><T>Back to my batches</T></Link>
    </Button>
  );
}
