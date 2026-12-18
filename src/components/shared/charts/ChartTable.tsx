"use client";

import { Table2 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { useT } from "@/i18n/t";

/** "Show as table" toggle under every chart: the same numbers as text (no colour needed to read them). */
export function ChartTable({ caption, head, rows }: { caption: string; head: [string, string]; rows: { label: string; value: ReactNode }[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const { t } = useT();
  return (
    <div className="mt-3">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-paddy-800 hover:underline"
      >
        <Table2 className="size-4" aria-hidden /> {open ? t("Hide table") : t("Show as table")}
      </button>
      {open && (
        <div id={id} className="relative mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr className="border-b border-line text-left text-muted-foreground">
                <th scope="col" className="py-2 pr-4 font-semibold">{head[0]}</th>
                <th scope="col" className="py-2 text-right font-semibold">{head[1]}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-line/60 last:border-0">
                  <th scope="row" className="py-2 pr-4 text-left font-normal text-ink">{r.label}</th>
                  <td className="py-2 text-right text-ink tabular-nums">{r.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
