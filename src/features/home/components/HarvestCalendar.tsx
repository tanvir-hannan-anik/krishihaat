import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { getBatches, requestTime } from "@/features/batches/api.server";
import { cn } from "@/lib/utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Bangladesh's six seasons (ritu) over the Gregorian months, as in the kit. */
const SEASONS: { name: string; span: number }[] = [
  { name: "Sheet", span: 1 },
  { name: "Basanta", span: 2 },
  { name: "Grishma", span: 2 },
  { name: "Barsha", span: 2 },
  { name: "Sharat", span: 2 },
  { name: "Hemanta", span: 2 },
  { name: "Sheet", span: 1 },
];
const monthOf = (iso: string) => Number(new Intl.DateTimeFormat("en-GB", { month: "numeric", timeZone: "Asia/Dhaka" }).format(new Date(iso))) - 1;

/**
 * H5 extra section: "Harvest calendar". Built from the live open batches: one row per crop,
 * a filled cell for every month in which one of its batches is harvested. No invented data.
 */
export async function HarvestCalendar() {
  const { batches } = await getBatches({ sort: "harvest-asc", available: true, limit: 24 });
  const thisMonth = monthOf(new Date(await requestTime()).toISOString());

  const rows = new Map<string, { crop: string; months: Set<number>; count: number }>();
  for (const b of batches) {
    const row = rows.get(b.cropName) ?? { crop: b.cropName, months: new Set<number>(), count: 0 };
    row.months.add(monthOf(b.harvestDate));
    row.count += 1;
    rows.set(b.cropName, row);
  }
  const list = [...rows.values()].sort((a, b) => Math.min(...a.months) - Math.min(...b.months));

  if (list.length === 0) {
    return <p className="mt-8 text-muted-foreground">The calendar fills in as farmer groups list their next harvests.</p>;
  }

  return (
    <div className="relative mt-8 overflow-x-auto rounded-lg border border-line bg-white">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <caption className="sr-only">Harvest months of the crops open for pre-order</caption>
        <thead>
          <tr className="text-xs text-muted-foreground">
            <th scope="col" className="w-48" />
            {SEASONS.map((s, i) => (
              <th key={i} colSpan={s.span} scope="colgroup" className="border-b border-line/70 px-1 pt-3 pb-1 font-normal">
                {s.name}
              </th>
            ))}
          </tr>
          <tr className="text-xs text-muted-foreground">
            <th scope="col" className="px-5 pb-2 text-left font-normal">
              Crop
            </th>
            {MONTHS.map((m, i) => (
              <th key={m} scope="col" className={cn("px-1 pb-2 font-normal", i === thisMonth && "bg-turmeric-50 font-semibold text-turmeric-700")}>
                {m}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.crop} className="border-t border-line/70">
              <th scope="row" className="px-5 py-3 text-left font-normal">
                <Link href={`/batches?search=${encodeURIComponent(r.crop)}`} className="font-semibold text-ink hover:underline">
                  {r.crop}
                </Link>
                <span className="ml-2 text-xs text-muted-foreground">{r.count} open</span>
              </th>
              {MONTHS.map((m, i) => (
                <td key={m} className={cn("px-0 py-3", i === thisMonth && "bg-turmeric-50")}>
                  {r.months.has(i) ? (
                    <span className="block h-3 rounded-sm bg-turmeric-500" title={`${r.crop}: harvest in ${m}`} />
                  ) : (
                    <span className="sr-only">-</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-5 py-3 text-right text-xs font-semibold text-turmeric-700">Highlighted column: this month</p>
    </div>
  );
}

export function HarvestCalendarSkeleton() {
  return <Skeleton className="mt-8 h-72 w-full bg-white" />;
}
