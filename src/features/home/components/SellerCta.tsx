import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { T } from "@/i18n/t";

/** Kit closing band for farmer groups: register as an operator. */
export function SellerCta() {
  return (
    <section className="relative isolate overflow-hidden bg-paddy-950" aria-labelledby="sell-title">
      <Image src="/photos/farmer_field.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-80" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-l from-paddy-950/95 via-paddy-950/75 to-paddy-950/20" aria-hidden />
      <div className="mx-auto flex max-w-7xl justify-end px-4 py-24 sm:px-6 lg:py-32">
        <div className="max-w-xl text-white">
          <h2 id="sell-title" className="text-4xl leading-tight tracking-tight sm:text-5xl">
            <T>Grow it. List it.</T>
            <span className="block text-turmeric-300"><T>Get paid before harvest.</T></span>
          </h2>
          <p className="mt-5 text-lg text-white/85">
            <T>Farmer groups and agro-entrepreneurs list upcoming harvests, see the demand, and dispatch when the crop is ready.</T>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="xl" variant="reserve">
              <Link href="/register?as=operator"><T>Register as operator</T></Link>
            </Button>
            <Button asChild size="xl" variant="outline" className="border-white bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link href="/about"><T>How verification works</T></Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
