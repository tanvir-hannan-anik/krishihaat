"use client";

import { cn } from "@/lib/utils";
import { setLang, useLang, type Lang } from "./lang";

const OPTIONS: { value: Lang; label: string; title: string }[] = [
  { value: "en", label: "EN", title: "English" },
  { value: "bn", label: "বাং", title: "বাংলা" },
];

/** English / বাংলা toggle for the navbar and the mobile menu. */
export function LanguageSwitch({ className, size = "sm" }: { className?: string; size?: "sm" | "lg" }) {
  const lang = useLang();
  return (
    <div role="group" aria-label="Language / ভাষা" className={cn("inline-flex rounded-full border border-line bg-sunk/60 p-0.5", className)}>
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          lang={o.value}
          title={o.title}
          aria-pressed={lang === o.value}
          onClick={() => setLang(o.value)}
          className={cn(
            "rounded-full font-semibold transition-colors",
            size === "lg" ? "h-10 px-5 text-base" : "h-8 px-3 text-sm",
            lang === o.value ? "bg-paddy-800 text-white shadow-sm" : "text-ink/70 hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
