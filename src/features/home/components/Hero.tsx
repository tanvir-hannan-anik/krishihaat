import { BadgeCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Moyna } from "@/components/shared/Moyna";
import { Button } from "@/components/ui/button";
import { ClosingSoon, ClosingSoonSkeleton } from "./ClosingSoon";
import { HeroIntro } from "./HeroIntro";
import { T } from "@/i18n/t";

/** H1: photo hero, headline, Browse Harvests + Sell Your Harvest, and the live "Closing soon" ledger. */
export function Hero() {
  return (
    <section className="relative">
      <div className="relative isolate overflow-hidden bg-paddy-950">
        <Image
          src="/photos/rice_farmer.jpg"
          alt="A farmer smiling in a paddy field at harvest"
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-[70%_30%] opacity-90"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-paddy-950/95 via-paddy-950/70 to-paddy-950/10" aria-hidden />
        <div className="mx-auto max-w-7xl px-4 pt-20 pb-24 sm:px-6 lg:pt-28 lg:pb-36">
          <div className="max-w-2xl text-white">
            <HeroIntro>
              {
                [
                  <h1 key="h" className="text-5xl leading-[1.02] font-bold tracking-tight sm:text-6xl lg:text-7xl">
                    <T>{"Buy the harvest before it's picked."}</T>
                  </h1>,
                  <p key="p" className="mt-6 max-w-xl text-lg text-white/85">
                    <T>Farmer groups list what they will harvest next. Reserve the kilos you want, pay online, and it reaches your door after harvest day.</T>
                  </p>,
                  <div key="b" className="mt-8 flex flex-wrap gap-3">
                    <Button asChild size="xl" variant="reserve">
                      <Link href="/batches"><T>Browse harvests</T></Link>
                    </Button>
                    <Button asChild size="xl" variant="outline" className="border-white bg-transparent text-white hover:bg-white/10 hover:text-white">
                      <Link href="/register?as=operator"><T>Sell your harvest</T></Link>
                    </Button>
                  </div>,
                  <p key="t" className="mt-8 flex items-center gap-2 text-sm text-white/75">
                    <BadgeCheck className="size-4 text-turmeric-300" aria-hidden />
                    <T>Every farmer group is checked by our team before it can list a batch.</T>
                  </p>,
                ] as ReactNode[]
              }
            </HeroIntro>
          </div>
        </div>
      </div>

      {/* Desktop: the ledger overlaps the photo's bottom edge, as in the kit. Mobile: it follows the hero. */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative -mt-12 lg:absolute lg:right-6 lg:bottom-0 lg:mt-0 lg:w-[400px] lg:translate-y-1/3 xl:right-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          <Suspense fallback={<ClosingSoonSkeleton />}>
            <ClosingSoon />
          </Suspense>
          <Moyna pose="hello" size={64} className="absolute -right-3 -bottom-6 hidden lg:block" alt="" />
        </div>
      </div>
    </section>
  );
}
