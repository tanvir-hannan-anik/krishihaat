"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ChartTable } from "./ChartTable";
import { compactNumber, niceTicks } from "./scale";
import { useT } from "@/i18n/t";

export type Point = { label: string; value: number; hint?: string };

/**
 * One-series area chart (kit "Orders per month"): 2 px paddy line over a soft paddy fill, 8 px
 * markers, crosshair + tooltip on hover/focus of each column. The line is drawn in a stretched
 * SVG (non-scaling stroke); markers and text are HTML, so nothing distorts at any width.
 */
export function AreaChart({
  data,
  format,
  caption,
  valueLabel,
  height = 220,
}: {
  data: Point[];
  format: (n: number) => string;
  caption: string;
  valueLabel: string;
  height?: number;
}) {
  const { n: digits, t: tr } = useT();
  const fmt = (v: number) => digits(format(v));
  const [active, setActive] = useState<number | null>(null);
  const ticks = niceTicks(Math.max(0, ...data.map((d) => d.value)));
  const top = ticks[ticks.length - 1]!;
  const n = data.length;
  const x = (i: number) => (n <= 1 ? 50 : (i / (n - 1)) * 100);
  const y = (v: number) => 100 - (top > 0 ? (v / top) * 100 : 0);
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.value)}`).join(" ");
  const area = n ? `${line} L${x(n - 1)},100 L${x(0)},100 Z` : "";

  return (
    <figure>
      <div className="flex gap-3" style={{ height }}>
        <div className="relative w-10 shrink-0 text-right text-xs text-muted-foreground tabular-nums" aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(t / top) * 100}%` }}>
              {digits(compactNumber(t))}
            </span>
          ))}
        </div>
        <div className="relative mx-2 flex-1" onMouseLeave={() => setActive(null)}>
          {ticks.map((t) => (
            <div key={t} aria-hidden className={cn("absolute -inset-x-2 border-t", t === 0 ? "border-ink/25" : "border-line/70")} style={{ bottom: `${(t / top) * 100}%` }} />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
            <path d={area} className="fill-paddy-600/12" />
            <path d={line} fill="none" className="stroke-paddy-700" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
          {active !== null && (
            <div aria-hidden className="absolute inset-y-0 border-l border-dashed border-ink/30" style={{ left: `${x(active)}%` }} />
          )}
          {data.map((d, i) => (
            <span
              key={d.label}
              aria-hidden
              className={cn(
                "absolute size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-paddy-700 bg-white ring-2 ring-white",
                active === i && "size-3.5 bg-paddy-700",
              )}
              style={{ left: `${x(i)}%`, bottom: `${100 - y(d.value)}%` }}
            />
          ))}
          {/* Hit columns: wider than the marks, one per point. */}
          <ul className="absolute -inset-x-2 inset-y-0 flex" aria-label={tr(caption)}>
            {data.map((d, i) => (
              <li key={d.label} className="relative flex-1">
                <span
                  tabIndex={0}
                  aria-label={`${d.label}: ${fmt(d.value)}${d.hint ? `, ${d.hint}` : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="block size-full outline-none focus-visible:bg-paddy-50/40"
                />
              </li>
            ))}
          </ul>
          {active !== null && data[active] && (
            <div
              role="tooltip"
              className={cn(
                "pointer-events-none absolute top-0 z-10 w-max max-w-52 rounded-md bg-ink px-2.5 py-1.5 text-xs text-white shadow-lg",
                x(active) > 60 ? "-translate-x-[calc(100%+10px)]" : "translate-x-[10px]",
              )}
              style={{ left: `${x(active)}%` }}
            >
              <span className="block font-semibold">{data[active].label}</span>
              {fmt(data[active].value)}
              {data[active].hint && <span className="block text-white/70">{data[active].hint}</span>}
            </div>
          )}
        </div>
      </div>
      <div className="relative mt-2 mr-2 ml-[3.75rem] h-5" aria-hidden>
        {data.map((d, i) => (
          <span
            key={d.label}
            className={cn("absolute -translate-x-1/2 text-xs text-muted-foreground", n > 8 && i % 2 === 1 && "hidden sm:inline")}
            style={{ left: `${x(i)}%` }}
          >
            {d.label}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">{tr(caption)}</figcaption>
      <ChartTable caption={tr(caption)} head={["", tr(valueLabel)]} rows={data.map((d) => ({ label: d.label, value: fmt(d.value) }))} />
    </figure>
  );
}
