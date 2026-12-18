import { CROP_CATEGORIES, type CropCategory } from "@/constants/categories";
import { isDistrict } from "@/constants/districts";
import type { BatchSort } from "@/types/domain";

/**
 * Challenge 1 + 3: the batch list state lives in the URL (?search=&category=&district=&sort=&page=).
 * Values are checked here so a hand-edited URL never produces a 400 from the API: unknown values
 * are dropped, exactly as if they were not set.
 */
export const PAGE_SIZE = 9;

export const SORT_OPTIONS: { value: BatchSort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "harvest-asc", label: "Harvest date, soonest" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

export type BatchQuery = {
  search?: string;
  category?: CropCategory;
  district?: string;
  sort?: BatchSort;
  page: number;
};

type RawParams = Record<string, string | string[] | undefined> | URLSearchParams;

const first = (params: RawParams, key: string): string | undefined => {
  const v = params instanceof URLSearchParams ? params.get(key) : params[key];
  const s = Array.isArray(v) ? v[0] : v;
  return s?.trim() || undefined;
};

export function parseBatchQuery(params: RawParams): BatchQuery {
  const search = first(params, "search")?.slice(0, 80);
  const category = first(params, "category");
  const district = first(params, "district");
  const sort = first(params, "sort");
  const page = Math.floor(Number(first(params, "page")));
  return {
    search,
    category: CROP_CATEGORIES.includes(category as CropCategory) ? (category as CropCategory) : undefined,
    district: isDistrict(district) ? district : undefined,
    sort: SORT_OPTIONS.some((o) => o.value === sort) && sort !== "newest" ? (sort as BatchSort) : undefined,
    page: Number.isFinite(page) && page > 1 ? Math.min(page, 1000) : 1,
  };
}

/** Query string for /batches (page 1 and empty values are left out, so URLs stay short). */
export function batchQueryString(q: Partial<BatchQuery>): string {
  const sp = new URLSearchParams();
  if (q.search) sp.set("search", q.search);
  if (q.category) sp.set("category", q.category);
  if (q.district) sp.set("district", q.district);
  if (q.sort && q.sort !== "newest") sp.set("sort", q.sort);
  if (q.page && q.page > 1) sp.set("page", String(q.page));
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export const hasFilters = (q: BatchQuery) => Boolean(q.search || q.category || q.district || q.sort);
