"use client";

import { ArrowDownUp, LayoutGrid, LoaderCircle, MapPin, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CROP_CATEGORIES } from "@/constants/categories";
import { DISTRICTS_BY_DIVISION } from "@/constants/districts";
import { batchQueryString, parseBatchQuery, SORT_OPTIONS, type BatchQuery } from "../query";
import { useT } from "@/i18n/t";

const ALL = "all";
const triggerClass =
  "h-12! w-full rounded-lg border-line bg-white px-4 text-base text-ink data-placeholder:text-ink [&>svg:first-child]:text-muted-foreground";

/**
 * Search, category, district and sort for /batches (Challenge 1). Every change writes the URL
 * (shareable, survives reload and Back) and resets to page 1; the server does the filtering.
 * Search waits 400 ms after typing stops, or runs at once on Enter.
 */
export function BatchFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = parseBatchQuery(params);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { t, place } = useT();

  // Local text follows the URL (Back button, "Clear filters"), but not the value we just pushed
  // ourselves, or typing ahead of the debounce would be overwritten.
  const urlSearch = query.search ?? "";
  const [text, setText] = useState(urlSearch);
  const [seenUrl, setSeenUrl] = useState(urlSearch);
  const [pushed, setPushed] = useState<string | null>(null);
  if (urlSearch !== seenUrl) {
    setSeenUrl(urlSearch);
    if (urlSearch !== pushed) setText(urlSearch);
  }

  const go = (next: Partial<BatchQuery>) => {
    const qs = batchQueryString({ ...query, ...next, page: 1 }); // any filter change → page 1 (C3)
    startTransition(() => router.push(`${pathname}${qs}`, { scroll: false }));
  };

  const pushSearch = (value: string) => {
    if (timer.current) clearTimeout(timer.current);
    const search = value.trim().slice(0, 80);
    if (search === urlSearch) return;
    setPushed(search);
    go({ search: search || undefined });
  };

  const onType = (value: string) => {
    setText(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => pushSearch(value), 400);
  };

  return (
    <form
      role="search"
      aria-label={t("Filter harvest batches")}
      onSubmit={(e) => {
        e.preventDefault();
        pushSearch(text);
      }}
      className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.8fr_1fr_1fr_1.1fr] lg:gap-4"
      aria-busy={pending}
    >
      <div className="relative md:col-span-2 lg:col-span-1">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="search"
          value={text}
          onChange={(e) => onType(e.target.value)}
          placeholder={t("Search by batch or crop, e.g. mango")}
          aria-label={t("Search by batch title or crop name")}
          maxLength={80}
          className="h-12 rounded-lg border-line bg-white pr-10 pl-11 text-base [&::-webkit-search-cancel-button]:hidden"
        />
        {pending ? (
          <LoaderCircle className="absolute top-1/2 right-4 size-4 -translate-y-1/2 animate-spin text-muted-foreground" aria-label={t("Updating results")} />
        ) : (
          text && (
            <button
              type="button"
              onClick={() => {
                setText("");
                pushSearch("");
              }}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-ink"
              aria-label={t("Clear search")}
            >
              <X className="size-4" />
            </button>
          )
        )}
      </div>

      <Select value={query.category ?? ALL} onValueChange={(v) => go({ category: v === ALL ? undefined : (v as BatchQuery["category"]) })}>
        <SelectTrigger className={triggerClass} aria-label={t("Crop category")}>
          <LayoutGrid className="size-4" aria-hidden />
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ALL}>{t("All categories")}</SelectItem>
          {CROP_CATEGORIES.map((c) => (
            <SelectItem key={c} value={c}>
              {place(c)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={query.district ?? ALL} onValueChange={(v) => go({ district: v === ALL ? undefined : v })}>
        <SelectTrigger className={triggerClass} aria-label={t("District")}>
          <MapPin className="size-4" aria-hidden />
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" className="max-h-80">
          <SelectItem value={ALL}>{t("All districts")}</SelectItem>
          {Object.entries(DISTRICTS_BY_DIVISION).map(([division, districts]) => (
            <SelectGroup key={division}>
              <SelectLabel>{t("{d} division", { d: place(division) })}</SelectLabel>
              {districts.map((d) => (
                <SelectItem key={d} value={d}>
                  {place(d)}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>

      <Select value={query.sort ?? "newest"} onValueChange={(v) => go({ sort: v as BatchQuery["sort"] })}>
        <SelectTrigger className={triggerClass} aria-label={t("Sort batches")}>
          <ArrowDownUp className="size-4" aria-hidden />
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          {SORT_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {t(o.label)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </form>
  );
}

export function BatchFiltersSkeleton() {
  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.8fr_1fr_1fr_1.1fr] lg:gap-4" aria-hidden>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className={`h-12 animate-pulse rounded-lg border border-line bg-white ${i === 0 ? "md:col-span-2 lg:col-span-1" : ""}`} />
      ))}
    </div>
  );
}
