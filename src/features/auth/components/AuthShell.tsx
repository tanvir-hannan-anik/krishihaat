import Image from "next/image";
import type { ReactNode } from "react";
import { T } from "@/i18n/t";

/** Split layout from the kit: harvest photo on the left (desktop), form on the right. */
export function AuthShell({
  photo,
  photoCaption,
  children,
}: {
  photo: string;
  photoCaption: string;
  children: ReactNode;
}) {
  return (
    <section className="mx-auto grid w-full max-w-6xl gap-0 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:py-12">
      <div className="relative hidden min-h-[640px] overflow-hidden rounded-l-xl lg:block">
        <Image src={photo} alt="" fill sizes="(min-width:1024px) 50vw, 0px" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-paddy-950/85 via-paddy-950/25 to-paddy-950/10" />
        <div className="absolute inset-x-10 bottom-10 text-white">
          <p className="font-display text-5xl leading-[1.05] font-bold tracking-tight">
            <T>{"Your share of this season's harvest."}</T>
          </p>
          <p className="mt-4 text-lg text-white/85"><T>Reserve from verified farmer groups across Bangladesh.</T></p>
          <p className="mt-10 text-xs text-white/60"><T>Photo:</T> <T>{photoCaption}</T></p>
        </div>
      </div>
      <div className="rounded-xl bg-white px-6 py-10 shadow-sm ring-1 ring-line sm:px-12 lg:rounded-l-none lg:py-14">
        <div className="mx-auto w-full max-w-md">{children}</div>
      </div>
    </section>
  );
}
