import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { ApiError } from "@/lib/api/errors";
import { serverFetch } from "@/lib/api/server-fetch";
import type { Batch, BatchListResult, BatchSort } from "@/types/domain";
import { PAGE_SIZE, type BatchQuery } from "./query";

/*
 * Public batch reads for Server Components. Availability changes with every payment, so these
 * are request-time reads (no-store), rendered inside <Suspense> under Cache Components.
 */

export async function getBatches(
  q: Partial<BatchQuery> & { limit?: number; available?: boolean; sort?: BatchSort },
): Promise<BatchListResult> {
  await connection();
  return serverFetch<BatchListResult>("/batches", {
    cache: "no-store",
    params: {
      search: q.search,
      category: q.category,
      district: q.district,
      sort: q.sort,
      page: q.page,
      limit: q.limit ?? PAGE_SIZE,
      available: q.available ? "true" : undefined,
    },
  });
}

/** One batch by id (any status). Missing or malformed id → null (the page renders notFound()). */
export const getBatch = cache(async (id: string): Promise<Batch | null> => {
  await connection();
  try {
    return await serverFetch<Batch>(`/batches/${encodeURIComponent(id)}`, { cache: "no-store" });
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) return null;
    throw err;
  }
});

/**
 * The request's clock for "days to harvest" labels. Read once per render through this helper so
 * components stay pure, and only at request time (never baked into a prerender).
 */
export async function requestTime(): Promise<number> {
  await connection();
  return Date.now();
}
