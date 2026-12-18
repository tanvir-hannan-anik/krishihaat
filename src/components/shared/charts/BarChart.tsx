"use client";

import { cn } from "@/lib/utils";
import { ChartTable } from "./ChartTable";
import { compactNumber, niceTicks } from "./scale";
import { useT } from "@/i18n/t";

export type Bar = { label: string; value: number; hint?: string };

/**
 * One-series column chart in the kit style: paddy bars with 4 px rounded tops on a quiet grid,
 * the largest bar in turmeric with its value on top (selective direct labels). Each bar shows a
 * tooltip on hover and keyboard focus; "Show as table" gives the same numbers as text.
 */
export function BarChart({
  data,
  format,
  caption,
  valueLabel,
  height = 240,
}: {
  data: Bar[];
  format: (n: number) => string;
  caption: string;
  valueLabel: string;
  height?: number;
}) {
  const { n: digits, t: tr } = useT();
  const fmt = (v: number) => digits(format(v));
  const max = Math.max(0, ...data.map((d) => d.value));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1]!;
  const peak = max > 0 ? data.findIndex((d) => d.value === max) : -1;

  return (
    <figure>
      <div className="flex gap-3" style={{ height }}>
        {/* Y axis */}
        <div className="relative w-10 shrink-0 text-right text-xs text-muted-foreground tabular-nums" aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(t / top) * 100}%` }}>
              {digits(compactNumber(t))}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          {ticks.map((t) => (
            <div key={t} aria-hidden className={cn("absolute inset-x-0 border-t", t === 0 ? "border-ink/25" : "border-line/70")} style={{ bottom: `${(t / top) * 100}%` }} />
          ))}
          <ul className="absolute inset-0 flex items-end gap-[2px]" aria-label={tr(caption)}>
            {data.map((d, i) => {
              const h = top > 0 ? (d.value / top) * 100 : 0;
              return (
                <li key={d.label} className="group relative flex h-full flex-1 items-end justify-center">
                  <span
                    tabIndex={0}
                    aria-label={`${d.label}: ${fmt(d.value)}${d.hint ? `, ${d.hint}` : ""}`}
                    className="relative flex h-full w-full max-w-14 items-end justify-center outline-none"
                  >
                    <span
                      className={cn(
                        "block w-[70%] rounded-t-[4px] transition-opacity group-hover:opacity-85",
                        i === peak ? "bg-turmeric-500" : "bg-paddy-600",
                        d.value > 0 && "min-h-[2px]",
                      )}
                      style={{ height: `${h}%` }}
                    />
                    {i === peak && (
                      <span aria-hidden className="absolute -translate-y-1 text-xs font-semibold text-ink tabular-nums" style={{ bottom: `${h}%` }}>
                        {digits(compactNumber(d.value))}
                      </span>
                    )}
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-max max-w-48 -translate-x-1/2 rounded-md bg-ink px-2.5 py-1.5 text-xs text-white shadow-lg group-focus-within:block group-hover:block"
                    >
                      <span className="block font-semibold">{d.label}</span>
                      {fmt(d.value)}
                      {d.hint && <span className="block text-white/70">{d.hint}</span>}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="ml-[3.25rem] flex gap-[2px] pt-2" aria-hidden>
        {data.map((d) => (
          <span key={d.label} className="flex-1 truncate px-0.5 text-center text-xs text-muted-foreground" title={d.label}>
            {d.label}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">{tr(caption)}</figcaption>
      <ChartTable caption={tr(caption)} head={["", tr(valueLabel)]} rows={data.map((d) => ({ label: d.label, value: fmt(d.value) }))} />
    </figure>
  );
}
