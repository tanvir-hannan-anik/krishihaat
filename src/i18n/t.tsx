"use client";

import { useCallback, useEffect, type ReactNode } from "react";
import { useLang, type Lang } from "./lang";
import { bn } from "./messages";
import { formatDate } from "@/lib/format";
import { placeLabel } from "./places";

const bnDate = new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });

export type Vars = Record<string, string | number>;

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** 0-9 → ০-৯ and "kg" → "কেজি" (for numbers already formatted as text, e.g. "1,620 kg"). */
export function bnDigits(s: string): string {
  return s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]).replace(/\bkg\b/g, "কেজি");
}

/**
 * The English text is the key: `t("Harvest batches")`, `t("Page {page} of {total}", { page, total })`.
 * A missing Bangla entry falls back to English, so nothing ever shows a raw key.
 * Numbers passed as vars are written with Bangla digits in Bangla.
 */
export function translate(lang: Lang, text: string, vars?: Vars): string {
  let s = lang === "bn" ? (bn[text] ?? placeLabel(text)) : text;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      const val = lang !== "bn" ? String(v) : typeof v === "number" ? bnDigits(v.toLocaleString("en-IN")) : bnDigits(placeLabel(v));
      s = s.replaceAll(`{${k}}`, val);
    }
  }
  return s;
}

/** `const { t, lang, n, place } = useT()` in client components. */
export function useT() {
  const lang = useLang();
  const t = useCallback((text: string, vars?: Vars) => translate(lang, text, vars), [lang]);
  /** Digits in the active language for an already-formatted string (prices, kilos, dates). */
  const n = useCallback((s: string | number) => (lang === "bn" ? bnDigits(String(s)) : String(s)), [lang]);
  /** Category / district / division label (the value sent to the server stays English). */
  const place = useCallback((name: string) => (lang === "bn" ? placeLabel(name) : name), [lang]);
  /** "12 Jun 2027" / "১২ জুন ২০২৭". */
  const date = useCallback(
    (value: string | number | Date | null | undefined) => {
      if (lang !== "bn" || value === null || value === undefined || value === "") return formatDate(value);
      const d = value instanceof Date ? value : new Date(value);
      return Number.isNaN(d.getTime()) ? "-" : bnDate.format(d);
    },
    [lang],
  );
  return { t, n, place, date, lang };
}

/** Translated text inside SERVER components (they can't call hooks): `<T>Harvest batches</T>`. */
export function T({ children, vars }: { children: string; vars?: Vars }) {
  const { t } = useT();
  return <>{t(children, vars)}</>;
}

/**
 * Translates its child when it is plain text (and writes its digits in Bangla); anything else is
 * rendered as given. Used inside shared building blocks whose props may be text or JSX.
 */
export function Tx({ children }: { children: ReactNode }) {
  const { t, n } = useT();
  if (typeof children === "string") return <>{n(t(children))}</>;
  if (typeof children === "number") return <>{n(children)}</>;
  return <>{children}</>;
}

/** Digits in the active language, for server components: `<N>{formatBDT(1620)}</N>`. */
export function N({ children }: { children: string | number }) {
  const { n } = useT();
  return <>{n(children)}</>;
}

/** A category / district name in the active language, for server components. */
export function Place({ children }: { children: string }) {
  const { place } = useT();
  return <>{place(children)}</>;
}

/** A date in the active language, for server components: `<D value={batch.harvestDate} />`. */
export function D({ value }: { value: string | number | Date | null | undefined }) {
  const { date } = useT();
  return <>{date(value)}</>;
}

/** Keeps <html lang> in step with the chosen language (screen readers, Bangla line breaking). */
export function LangSync() {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}
