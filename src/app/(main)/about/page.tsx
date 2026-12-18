import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/shared/Reveal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: "How KrishiHaat works: verified farmer groups list upcoming harvests, buyers pre-order by the kilo and pay once.",
};

const LIFECYCLE = [
  { status: "open", text: "Buyers reserve kilos and pay. The batch closes on harvest day or when it sells out." },
  { status: "dispatched", text: "Harvested, graded and on the road. Every paid order moves with it." },
  { status: "delivered", text: "At the buyer's door. The batch and its orders are done." },
  { status: "cancelled", text: "If a flood or storm ruins the crop, paid orders become refund pending." },
] as const;

const ACCOUNTS = [
  { role: "role_user", items: ["Browse and search open batches", "Reserve kilos and pay online", "Track orders and payments"] },
  { role: "role_operator", items: ["Farmer groups and agro-entrepreneurs", "List batches once verified", "Dispatch, deliver, or cancel"] },
  { role: "role_admin", items: ["Keeps the crop list tidy", "Verifies every operator", "Watches batches and payments"] },
] as const;

const FAQ = [
  {
    q: "What happens if the harvest fails?",
    a: "The operator cancels the batch and every paid order is marked refund pending. You'll see it in your orders and payment history.",
  },
  {
    q: "When will my order arrive?",
    a: "After the batch's harvest date. The farmer group dispatches every paid order together, and you can follow it from dispatched to delivered in your dashboard.",
  },
  {
    q: "Which payment methods work?",
    a: "You pay once, online, when you reserve: by card on our secure payment page. The amount is always worked out by KrishiHaat, never by your browser.",
  },
  {
    q: "How are farmer groups checked?",
    a: "A new operator account can't list anything until the KrishiHaat team verifies it. Every batch you see comes from a verified group.",
  },
  {
    q: "What if two people buy the last kilos at once?",
    a: "Kilos are taken first come, first served at the moment the payment is confirmed. If someone else got there first, your payment is marked for a full refund.",
  },
];

/** /about: static, prerendered (kit "About"). */
export default function AboutPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-paddy-950">
        <Image src="/photos/river_field.jpg" alt="Fishermen on a river beside green paddy fields" fill priority sizes="100vw" className="-z-10 object-cover opacity-85" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-paddy-950/90 via-paddy-950/40 to-transparent" aria-hidden />
        <div className="mx-auto max-w-7xl px-4 pt-40 pb-16 text-white sm:px-6 lg:pt-56 lg:pb-20">
          <p className="text-white/80">About KrishiHaat</p>
          <h1 className="mt-3 max-w-3xl text-5xl leading-[1.02] font-bold tracking-tight sm:text-6xl">Fewer hands between the field and your kitchen.</h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-2 lg:gap-16">
        <p className="text-xl leading-relaxed text-ink">
          A mango from Rajshahi or a hilsa from Chandpur usually passes through three or four traders before it reaches a city kitchen. Each one adds a
          margin, and the farmer still sells at the lowest price of the season.
        </p>
        <p className="text-lg leading-relaxed text-muted-foreground">
          KrishiHaat lets verified farmer groups list an upcoming harvest and take pre-orders for it. Buyers pay up front, the group knows the demand before
          picking, and the produce goes straight from the farm to the buyer after harvest day.
        </p>
      </section>

      <section className="bg-white" aria-labelledby="life-title">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <h2 id="life-title" className="text-4xl tracking-tight text-ink">
            The life of a batch
          </h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {LIFECYCLE.map((s, i) => (
              <Reveal as="li" key={s.status} delay={i * 0.08}>
                <div className="flex items-center gap-3">
                  <StatusBadge status={s.status} />
                  {i < 2 && <span className="hidden h-px flex-1 border-t border-dashed border-paddy-300 lg:block" aria-hidden />}
                </div>
                <p className="mt-4 text-ink/85">{s.text}</p>
              </Reveal>
            ))}
          </ol>
          <p className="mt-12 text-sm text-muted-foreground">A batch only moves forward. Delivered and cancelled are final.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6" aria-labelledby="accounts-title">
        <h2 id="accounts-title" className="text-4xl tracking-tight text-ink">
          Three kinds of account
        </h2>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {ACCOUNTS.map((a) => (
            <div key={a.role}>
              <StatusBadge status={a.role} />
              <ul className="mt-4 divide-y divide-line border-t border-line">
                {a.items.map((item) => (
                  <li key={item} className="py-3 text-ink">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="xl">
            <Link href="/register">Create a buyer account</Link>
          </Button>
          <Button asChild size="xl" variant="outline-brand">
            <Link href="/register?as=operator">Register as operator</Link>
          </Button>
        </div>
      </section>

      <section className="bg-white" aria-labelledby="faq-title">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <h2 id="faq-title" className="text-4xl tracking-tight text-ink">
            Questions people ask
          </h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {FAQ.map((f, i) => (
              <details key={f.q} className="group" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus className="size-5 shrink-0 transition-transform group-open:rotate-45" aria-hidden />
                </summary>
                <p className="max-w-3xl pb-6 text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
