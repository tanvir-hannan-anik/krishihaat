/** Rounded axis maximum and evenly spaced ticks (0 … max) for a value range starting at zero. */
export function niceTicks(maxValue: number, count = 4): number[] {
  if (!(maxValue > 0)) return [0, 1];
  const rough = maxValue / count;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= rough) ?? 10 * pow;
  const top = Math.ceil(maxValue / step) * step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => Math.round(i * step * 100) / 100);
}

/** Compact axis label: 1,20,000 → 1.2L, 25,000 → 25k (South-Asian units for money). */
export function compactNumber(n: number): string {
  if (n >= 10_000_000) return `${+(n / 10_000_000).toFixed(1)}Cr`;
  if (n >= 100_000) return `${+(n / 100_000).toFixed(1)}L`;
  if (n >= 1_000) return `${+(n / 1_000).toFixed(1)}k`;
  return String(n);
}
