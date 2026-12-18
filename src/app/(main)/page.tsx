import { Suspense } from "react";
import { BatchGridSkeleton } from "@/features/batches/components/BatchGrid";
import { AskMoynaBand } from "@/features/home/components/AskMoynaBand";
import { HarvestCalendar, HarvestCalendarSkeleton } from "@/features/home/components/HarvestCalendar";
import { Hero } from "@/features/home/components/Hero";
import { HowItWorks } from "@/features/home/components/HowItWorks";
import { LatestBatches } from "@/features/home/components/LatestBatches";
import { OperatorsBand, OperatorsBandSkeleton } from "@/features/home/components/OperatorsBand";
import { SellerCta } from "@/features/home/components/SellerCta";

/**
 * Home (H1–H5) + the kit's operators band (live figures) and Moyna, the AI helper. Static parts are prerendered; the live parts (closing soon, latest batches,
 * harvest calendar) are read from the API at request time and stream in behind skeletons.
 */
export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="mx-auto w-full max-w-7xl px-4 pt-20 pb-20 sm:px-6 lg:pt-32" aria-labelledby="open-batches">
        <Suspense fallback={<BatchGridSkeleton count={6} label="Loading open batches" />}>
          <LatestBatches />
        </Suspense>
      </section>

      <HowItWorks />

      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:py-24" aria-labelledby="calendar-title">
        <h2 id="calendar-title" className="text-4xl tracking-tight text-ink sm:text-5xl">
          Harvest calendar
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          When each crop open for pre-order is picked. Batches open up to months before harvest, so you can reserve early.
        </p>
        <Suspense fallback={<HarvestCalendarSkeleton />}>
          <HarvestCalendar />
        </Suspense>
      </section>

      <Suspense fallback={<OperatorsBandSkeleton />}>
        <OperatorsBand />
      </Suspense>

      <AskMoynaBand />

      <SellerCta />
    </>
  );
}
