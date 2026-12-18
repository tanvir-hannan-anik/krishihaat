import type { Metadata } from "next";
import { resolveImageUrl } from "@/lib/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Reveal } from "@/components/shared/Reveal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getBatch,
  getBatches,
  requestTime,
} from "@/features/batches/api.server";
import { BatchFacts } from "@/features/batches/components/BatchFacts";
import {
  BatchGrid,
  BatchGridSkeleton,
} from "@/features/batches/components/BatchGrid";
import { BatchImage } from "@/features/batches/components/BatchImage";
import { MobileReserveBar } from "@/features/batches/components/MobileReserveBar";
import { OperatorCard } from "@/features/batches/components/OperatorCard";
import { ReservePanel } from "@/features/batches/components/ReservePanel";
import { MoynaBatchTips } from "@/features/moyna/components/MoynaBatchTips";
import { ShieldCheck } from "lucide-react";
import type { Batch } from "@/types/domain";
import { Place, T } from "@/i18n/t";

export async function generateMetadata({
  params,
}: PageProps<"/batches/[id]">): Promise<Metadata> {
  const batch = await getBatch((await params).id);
  if (!batch) return { title: "Batch not found" };
  return {
    title: batch.title,
    description: `${batch.cropName} from ${batch.farmName}, ${batch.district}. ${batch.description.slice(0, 120)}`,
    openGraph: {
      images: [resolveImageUrl(batch.image) ?? "/photos/haat_baskets.jpg"],
    },
  };
}

/** /batches/[id] (P4–P8): any status is shown, with the reason it can or can't be ordered. */
export default function BatchDetailsPage({
  params,
}: PageProps<"/batches/[id]">) {
  return (
    <Suspense fallback={<DetailsSkeleton />}>
      <BatchDetails params={params} />
    </Suspense>
  );
}

async function BatchDetails({
  params,
}: Pick<PageProps<"/batches/[id]">, "params">) {
  const batch = await getBatch((await params).id);
  if (!batch) notFound();
  const now = await requestTime();

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-16 sm:px-6 lg:pt-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Harvest batches", href: "/batches" },
            {
              label: batch.district,
              href: `/batches?district=${encodeURIComponent(batch.district)}`,
            },
            { label: batch.title },
          ]}
        />

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
          <div className="min-w-0">
            <Reveal y={10}>
              <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-sunk">
                <BatchImage
                  src={batch.image}
                  alt={batch.title}
                  priority
                  sizes="(min-width: 1024px) 760px, 100vw"
                />
              </div>
            </Reveal>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <p className="text-sm text-muted-foreground">
                <Place>{batch.category}</Place> · {batch.cropName}
              </p>
              {batch.status !== "open" && <StatusBadge status={batch.status} />}
              {batch.status === "open" && batch.isSoldOut && (
                <StatusBadge status="sold_out" />
              )}
            </div>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              {batch.title}
            </h1>
            <p className="mt-3 flex items-center gap-2 text-ink">
              {batch.farmName}, <Place>{batch.district}</Place>
              <ShieldCheck
                className="size-5 text-paddy-600"
                aria-label="Verified farmer group"
              />
            </p>

            <div className="mt-8">
              <BatchFacts batch={batch} now={now} />
            </div>

            <section className="mt-12" aria-labelledby="about-harvest">
              <h2 id="about-harvest" className="text-2xl text-ink">
                <T>About this harvest</T>
              </h2>
              <p className="mt-3 max-w-3xl text-lg leading-relaxed whitespace-pre-line text-ink/85">
                {batch.description}
              </p>
            </section>

            {batch.isOrderable && (
              <MoynaBatchTips
                cropName={batch.cropName}
                title={batch.title}
                district={batch.district}
              />
            )}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <ReservePanel batch={batch} />
            <OperatorCard batch={batch} />
          </aside>
        </div>
      </div>

      <Suspense fallback={<RelatedSkeleton />}>
        <RelatedBatches batch={batch} />
      </Suspense>

      <MobileReserveBar batch={batch} />
    </>
  );
}

/** "More Fruit batches": other orderable batches in the same category. */
async function RelatedBatches({ batch }: { batch: Batch }) {
  const { batches } = await getBatches({
    category: batch.category,
    available: true,
    sort: "harvest-asc",
    limit: 4,
  });
  const related = batches.filter((b) => b._id !== batch._id).slice(0, 3);
  if (related.length === 0) return null;
  const now = await requestTime();
  return (
    <section className="border-t border-line" aria-labelledby="related-title">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="related-title" className="text-3xl tracking-tight text-ink">
          <T vars={{ c: batch.category }}>{"More {c} batches"}</T>
        </h2>
        <div className="mt-8">
          <BatchGrid batches={related} now={now} />
        </div>
      </div>
    </section>
  );
}

function RelatedSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <Skeleton className="mb-8 h-9 w-64" />
      <BatchGridSkeleton count={3} label="Loading more batches" />
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 pt-6 pb-16 sm:px-6 lg:pt-8"
      role="status"
      aria-label="Loading batch"
    >
      <Skeleton className="h-4 w-72" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
        <div className="space-y-5">
          <Skeleton className="aspect-[16/10] w-full" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-24 w-full" />
        </div>
        <div className="space-y-5">
          <Skeleton className="h-[420px] w-full bg-white" />
          <Skeleton className="h-36 w-full bg-white" />
        </div>
      </div>
    </div>
  );
}
