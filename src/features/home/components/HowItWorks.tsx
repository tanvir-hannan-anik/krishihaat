import Image from "next/image";
import { Reveal } from "@/components/shared/Reveal";
import { N, T } from "@/i18n/t";

const STEPS = [
  { title: "Reserve your kilos", text: "Pick a batch and enter how many kg you want. Each farm sets a minimum." },
  { title: "Pay once, online", text: "Pay securely online when you reserve. The kilos are yours." },
  { title: "The farm harvests", text: "On harvest day the group picks, grades and packs your order." },
  { title: "It comes to your door", text: "Track it in your dashboard from dispatched to delivered." },
];

/** H4: How KrishiHaat works, in four steps (kit "How a pre-order works"). */
export function HowItWorks() {
  return (
    <section className="bg-white" aria-labelledby="how-title">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <Reveal className="relative aspect-[5/4] overflow-hidden rounded-lg bg-sunk">
          <Image src="/photos/lychee_box.jpg" alt="Lychees packed in crates on harvest day" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          <p className="absolute bottom-4 left-4 rounded-md bg-white px-3 py-1.5 text-sm text-ink shadow"><T>Packed on harvest day, Dinajpur</T></p>
        </Reveal>
        <div>
          <h2 id="how-title" className="text-4xl tracking-tight text-ink sm:text-5xl">
            <T>How a pre-order works</T>
          </h2>
          <ol className="mt-10 space-y-8">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.08} className="flex gap-5">
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full border-2 font-display font-bold ${
                    i === 0 ? "border-paddy-800 bg-paddy-800 text-white" : "border-paddy-800 text-paddy-800"
                  }`}
                  aria-hidden
                >
                  <N>{i + 1}</N>
                </span>
                <div>
                  <h3 className="text-xl text-ink">
                    <span className="sr-only"><T vars={{ n: i + 1 }}>{"Step {n}: "}</T></span>
                    <T>{s.title}</T>
                  </h3>
                  <p className="mt-1 text-muted-foreground"><T>{s.text}</T></p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
