import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getBatches, requestTime } from "@/features/batches/api.server";
import { BatchFilters, BatchFiltersSkeleton } from "@/features/batches/components/BatchFilters";
import { BatchGrid, BatchGridSkeleton } from "@/features/batches/components/BatchGrid";
import { Pagination } from "@/features/batches/components/Pagination";
import { batchQueryString, hasFilters, PAGE_SIZE, parseBatchQuery, type BatchQuery } from "@/features/batches/query";
import { Place, T } from "@/i18n/t";

export const metadata: Metadata = {
  title: "Harvest batches",
  description: "Every open harvest batch on KrishiHaat. Search by crop, filter by category and district, and pre-order by the kilo.",
};

/**
 * /batches (P1–P3, Challenges 1 + 3). The header and filter bar are part of the static shell;
 * the results are read on the server from the URL and stream in. Each distinct query gets its own
 * Suspense key, so changing a filter shows the skeleton instead of stale cards.
 */
export default function BatchesPage({ searchParams }: PageProps<"/batches">) {
  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6 lg:pt-12 lg:pb-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Harvest batches" }]} />
          <PageHeader
            size="page"
            className="mt-4"
            title={<T>Harvest batches</T>}
            description={<T>Every batch is open for pre-order until its harvest date or until the kilos run out.</T>}
          />
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <Suspense fallback={<BatchFiltersSkeleton />}>
          <BatchFilters />
        </Suspense>
        <Suspense fallback={<ResultsSkeleton />}>
          <BatchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function BatchResults({ searchParams }: Pick<PageProps<"/batches">, "searchParams">) {
  const query = parseBatchQuery(await searchParams);
  return (
    <Suspense key={batchQueryString(query)} fallback={<ResultsSkeleton />}>
      <BatchResultsList query={query} />
    </Suspense>
  );
}

async function BatchResultsList({ query }: { query: BatchQuery }) {
  const data = await getBatches({ ...query, limit: PAGE_SIZE });
  const now = await requestTime();
  const filtered = hasFilters(query);

  if (data.total === 0) {
    return filtered ? (
      <EmptyState
        className="mt-6"
        title={<T>No batch matches that yet</T>}
        description={<T>Nothing matches those filters right now. Try fewer filters, or ask Moyna to help you find something close.</T>}
        actions={
          <>
            <Button asChild size="xl">
              <Link href="/batches"><T>Clear filters</T></Link>
            </Button>
            <Button asChild size="xl" variant="outline-brand">
              <Link href="/ask-moyna"><T>Ask Moyna</T></Link>
            </Button>
          </>
        }
      />
    ) : (
      <EmptyState
        className="mt-6"
        pose="sleep"
        title={<T>No batches are open right now</T>}
        description={<T>{"Farmer groups list new harvests every week. Check back soon, or ask Moyna what's coming next."}</T>}
        actions={
          <Button asChild size="xl" variant="outline-brand">
            <Link href="/ask-moyna"><T>Ask Moyna</T></Link>
          </Button>
        }
      />
    );
  }

  if (data.batches.length === 0) {
    return (
      <EmptyState
        className="mt-6"
        title={<T>That page is past the last batch</T>}
        description={<T vars={{ n: data.total, p: data.totalPages }}>{"There are {n} batches over {p} pages."}</T>}
        actions={
          <Button asChild size="xl">
            <Link href={`/batches${batchQueryString({ ...query, page: 1 })}`}><T>Go to page 1</T></Link>
          </Button>
        }
      />
    );
  }

  const from = (data.page - 1) * data.limit + 1;
  const to = from + data.batches.length - 1;
  return (
    <section aria-label="Results" className="mt-6">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p aria-live="polite" className="text-ink">
          <span className="font-semibold">
            <T vars={{ n: data.total }}>{data.total === 1 ? "{n} batch" : "{n} batches"}</T>
          </span>
          {filtered && <span className="ml-2 text-muted-foreground"><T>match</T> {describe(query)}</span>}
          {data.totalPages > 1 && (
            <span className="ml-2 text-sm text-muted-foreground">
              · <T vars={{ from, to }}>{"showing {from}–{to}"}</T>
            </span>
          )}
        </p>
        {filtered && (
          <Link href="/batches" className="text-sm font-semibold text-khata-700 hover:underline">
            <T>Clear filters</T>
          </Link>
        )}
      </div>
      <BatchGrid batches={data.batches} now={now} eager={3} />
      <Pagination query={{ ...query, page: data.page }} totalPages={data.totalPages} />
    </section>
  );
}

/** "“mango” in Fruit, Rajshahi" */
function describe(q: BatchQuery) {
  const where = [q.category, q.district].filter((v): v is NonNullable<typeof v> => Boolean(v));
  return (
    <>
      {q.search && `“${q.search}” `}
      {where.length > 0 && (
        <>
          <T>in</T>{" "}
          {where.map((w, i) => (
            <span key={w}>
              {i > 0 && ", "}
              <Place>{w}</Place>
            </span>
          ))}
        </>
      )}
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-6">
      <Skeleton className="mb-5 h-6 w-48" />
      <BatchGridSkeleton count={PAGE_SIZE} />
    </div>
  );
}
