import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { getBatches } from "@/features/batches/api.server";
import type { Batch } from "@/types/domain";
import { N, T } from "@/i18n/t";

/** All open batches that still have kilos (the API pages at 24; a few pages are plenty for these totals). */
async function openBatches(): Promise<{ batches: Batch[]; total: number }> {
  const first = await getBatches({ available: true, sort: "newest", limit: 24, page: 1 });
  const pages = Math.min(first.totalPages, 5);
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => getBatches({ available: true, sort: "newest", limit: 24, page: i + 2 })));
  return { batches: [first, ...rest].flatMap((r) => r.batches), total: first.total };
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-3xl font-bold tracking-tight text-turmeric-300"><N>{value}</N></p>
      <p className="mt-1 text-sm text-white/70"><T>{label}</T></p>
    </div>
  );
}

/**
 * Kit home "From the operators" band, with LIVE figures from the open batches (no invented quote or totals):
 * open batches, farmer groups listing, districts and kilos still open for pre-order.
 */
export async function OperatorsBand() {
  const { batches, total } = await openBatches();
  const groups = new Set(batches.map((b) => b.farmName)).size;
  const districts = new Set(batches.map((b) => b.district)).size;
  const kilos = batches.reduce((sum, b) => sum + b.availableKg, 0);

  return (
    <section className="grid bg-paddy-950 lg:grid-cols-2" aria-labelledby="operators-title">
      <div className="relative min-h-72 lg:min-h-[520px]">
        <Image src="/photos/farmers_carry.jpg" alt="Farmers carrying freshly cut paddy bundles across a field" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex items-center px-6 py-16 sm:px-12 lg:px-16">
        <div className="max-w-xl text-white">
          <p className="text-sm text-white/70"><T>For farmer groups</T></p>
          <h2 id="operators-title" className="mt-4 text-3xl leading-snug tracking-tight sm:text-4xl">
            <T>{"List the harvest before it's picked. Know the demand, and get paid, before harvest day."}</T>
          </h2>
          <p className="mt-5 text-white/80">
            <T>Verified farmer groups and agro-entrepreneurs sell straight to the people who eat what they grow, with no trader in between.</T>
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/15 pt-8 sm:grid-cols-4">
            <Figure value={total.toLocaleString("en-IN")} label="open batches" />
            <Figure value={groups.toLocaleString("en-IN")} label="farmer groups listing" />
            <Figure value={districts.toLocaleString("en-IN")} label="districts" />
            <Figure value={`${kilos.toLocaleString("en-IN")} kg`} label="open for pre-order" />
          </dl>
          <Link href="/register?as=operator" className="mt-10 inline-block font-semibold text-turmeric-300 underline underline-offset-4 hover:text-turmeric-100">
            <T>List your harvest on KrishiHaat</T>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function OperatorsBandSkeleton() {
  return (
    <section className="grid bg-paddy-950 lg:grid-cols-2" aria-busy aria-label="Loading">
      <Skeleton className="min-h-72 rounded-none bg-paddy-900 lg:min-h-[520px]" />
      <div className="space-y-4 px-6 py-16 sm:px-12 lg:px-16">
        <Skeleton className="h-4 w-32 bg-paddy-900" />
        <Skeleton className="h-24 w-full max-w-lg bg-paddy-900" />
        <Skeleton className="h-16 w-full max-w-lg bg-paddy-900" />
      </div>
    </section>
  );
}
