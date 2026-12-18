/**
 * Display formatters (CONVENTIONS: money → ৳2,520, dates → 28 May 2027).
 * Display only: totals are always computed by the server.
 */
const bdt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const kg = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });
const dateTimeFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Dhaka",
});

const toDate = (value: string | number | Date) => (value instanceof Date ? value : new Date(value));
const valid = (d: Date) => !Number.isNaN(d.getTime());

/** ৳2,520 (South-Asian digit grouping: ৳1,82,000). */
export const formatBDT = (amount: number | null | undefined) => `৳${bdt.format(amount ?? 0)}`;

/** 1,240 kg */
export const formatKg = (value: number | null | undefined) => `${kg.format(value ?? 0)} kg`;

/** 28 May 2027 */
export function formatDate(value: string | number | Date | null | undefined) {
  if (value === null || value === undefined || value === "") return "-";
  const d = toDate(value);
  return valid(d) ? dateFmt.format(d) : "-";
}

/** 28 May 2027, 4:05 pm */
export function formatDateTime(value: string | number | Date | null | undefined) {
  if (value === null || value === undefined || value === "") return "-";
  const d = toDate(value);
  return valid(d) ? dateTimeFmt.format(d) : "-";
}

/** Whole days from `now` until `value` (negative once passed). Pass `now` from the caller to keep renders pure. */
export function daysUntil(value: string | number | Date, now: number): number {
  const d = toDate(value);
  return Math.ceil((d.getTime() - now) / 86_400_000);
}

/** "Rafiq Ahmed" → "RA" */
export const initials = (name: string | null | undefined) =>
  (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";
