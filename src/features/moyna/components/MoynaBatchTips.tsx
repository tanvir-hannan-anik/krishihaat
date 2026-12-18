"use client";

import { Sparkles } from "lucide-react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { moynaStore } from "../store";
import { MoynaFigure } from "./MoynaFigure";
import { useT } from "@/i18n/t";

/**
 * Batch details (kit 03 "Moyna's tips"): ready-made questions about this crop that open the Moyna chat and
 * ask at once. The answer comes from the live AI endpoint with the open batches, never from text stored here.
 * Not shown to operators and admins (the assistant answers buyers only).
 */
export function MoynaBatchTips({ cropName, title, district }: { cropName: string; title: string; district: string }) {
  const { role, isPending } = useCurrentUser();
  const { t, place } = useT();
  if (isPending || (role && role !== "user")) return null;

  const crop = cropName.toLowerCase();
  const questions = [
    t("How should I store {crop} after delivery?", { crop }),
    t('Is "{title}" a good price compared with other {crop} batches?', { title, crop }),
    t("What can I cook with {crop}?", { crop }),
    t("Are there other {crop} batches near {district}?", { crop, district: place(district) }),
  ];

  return (
    <section className="mt-12 flex flex-col gap-5 rounded-xl border border-turmeric-100 bg-turmeric-50 p-6 sm:flex-row sm:items-start" aria-labelledby="moyna-tips">
      <MoynaFigure pose="talk" size={88} className="shrink-0 self-center sm:self-start" />
      <div className="min-w-0">
        <h2 id="moyna-tips" className="text-2xl text-ink">
          {t("Ask Moyna about this {crop}", { crop })}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("Moyna, our AI helper, answers from this batch and every batch open right now.")}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {questions.map((q) => (
            <li key={q}>
              <button
                type="button"
                onClick={() => moynaStore.ask(q)}
                className="inline-flex items-center gap-2 rounded-full border border-turmeric-300 bg-white px-4 py-2 text-left text-sm text-ink transition-colors hover:border-turmeric-500 hover:bg-turmeric-100"
              >
                <Sparkles className="size-4 shrink-0 text-turmeric-600" aria-hidden />
                {q}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
