"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MoynaFigure } from "@/features/moyna/components/MoynaFigure";
import { moynaStore } from "@/features/moyna/store";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useT } from "@/i18n/t";

const QUESTIONS = ["Which mango batch harvests first?", "Help me pick rice for biryani", "What's the cheapest honey right now?"];

/**
 * Home: introduces Moyna, the AI harvest helper. The chips open the floating chat and ask right away
 * (guests are asked to log in first). Hidden for operators and admins: the assistant answers buyers.
 */
export function AskMoynaBand() {
  const { role, isPending } = useCurrentUser();
  const { t } = useT();
  if (!isPending && role && role !== "user") return null;

  return (
    <section className="bg-white" aria-labelledby="moyna-band-title">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-24">
        <div className="relative mx-auto grid size-64 place-items-center sm:size-80">
          <div className="absolute inset-0 rounded-full bg-turmeric-100" aria-hidden />
          <div className="absolute inset-6 rounded-full border-2 border-dashed border-turmeric-300" aria-hidden />
          <MoynaFigure pose="hello" size={200} className="relative" />
        </div>

        <div className="khata py-8 pr-6 sm:pr-10">
          <p className="flex items-center gap-2 text-sm font-semibold text-turmeric-700">
            <Sparkles className="size-4" aria-hidden /> {t("AI harvest helper")}
          </p>
          <h2 id="moyna-band-title" className="mt-3 text-4xl tracking-tight text-ink sm:text-5xl">
            {t("Not sure what to pre-order? Ask Moyna.")}
          </h2>
          <p className="mt-4 max-w-xl text-muted-foreground">
            {t("Moyna knows every batch that is open right now: what harvests first, what fits your budget, what reaches your district, and how to store it once it arrives.")}
          </p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Ask Moyna">
            {QUESTIONS.map((q) => (
              <li key={q}>
                <button
                  type="button"
                  onClick={() => moynaStore.ask(t(q))}
                  className="rounded-full border border-line bg-white px-4 py-2 text-sm text-ink transition-colors hover:border-paddy-300 hover:bg-paddy-50"
                >
                  {t(q)}
                </button>
              </li>
            ))}
          </ul>
          <Button asChild size="xl" className="mt-8">
            <Link href="/ask-moyna">
              {t("Open Ask Moyna")} <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
