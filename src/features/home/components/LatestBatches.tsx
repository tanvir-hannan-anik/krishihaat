import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { categoryHref, CROP_CATEGORIES } from "@/constants/categories";
import { getBatches, requestTime } from "@/features/batches/api.server";
import { BatchGrid } from "@/features/batches/components/BatchGrid";
import { Place, T } from "@/i18n/t";

/** H3: the six newest open batches that still have kilos, with category shortcuts. */
export async function LatestBatches() {
  const { batches, total } = await getBatches({ sort: "newest", available: true, limit: 6 });
  const now = await requestTime();

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="open-batches" className="text-4xl tracking-tight text-ink sm:text-5xl">
            <T>Open for pre-order</T>
          </h2>
          <p className="mt-3 text-muted-foreground"><T>Kilos are reserved first come, first served. When a batch runs out, it closes.</T></p>
        </div>
        {total > 0 && (
          <Link href="/batches" className="font-semibold text-paddy-800 underline underline-offset-4 hover:text-paddy-900">
            <T>See all open batches</T>
          </Link>
        )}
      </div>

      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Browse by category">
        <li>
          <Link href="/batches" className="inline-flex h-9 items-center rounded-full bg-paddy-800 px-4 text-sm font-semibold text-white">
            <T>All</T>
          </Link>
        </li>
        {CROP_CATEGORIES.map((c) => (
          <li key={c}>
            <Link
              href={categoryHref(c)}
              className="inline-flex h-9 items-center rounded-full border border-line bg-white px-4 text-sm text-ink transition-colors hover:border-paddy-300 hover:bg-paddy-50"
            >
              <Place>{c}</Place>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        {batches.length > 0 ? (
          <BatchGrid batches={batches} now={now} />
        ) : (
          <EmptyState
            pose="sleep"
            title={<T>No batches are open right now</T>}
            description={<T>Farmer groups list new harvests every week. Check back soon.</T>}
            actions={
              <Button asChild size="xl" variant="outline-brand">
                <Link href="/register?as=operator"><T>List your harvest</T></Link>
              </Button>
            }
          />
        )}
      </div>
    </>
  );
}
