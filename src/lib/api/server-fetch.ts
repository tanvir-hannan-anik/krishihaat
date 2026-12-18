import "server-only";
import { serverApiUrl } from "@/lib/env";
import { ApiError, type ServerErrorBody } from "./errors";

type ServerFetchOptions = {
  params?: Record<string, string | number | undefined | null>;
  /** Next fetch cache hints; omit for request-time data. */
  next?: { revalidate?: number | false; tags?: string[] };
  cache?: RequestCache;
};

/**
 * Server Components fetch for PUBLIC endpoints (home, /batches, details). No token is sent:
 * protected data is always loaded in the browser through lib/api/http.ts with a Bearer JWT.
 * Unwraps `data` from the success envelope and throws ApiError on any non-2xx answer, so a page
 * can turn a 404 into notFound().
 */
export async function serverFetch<T>(path: string, { params, next, cache }: ServerFetchOptions = {}): Promise<T> {
  const url = new URL(`${serverApiUrl()}/api${path.startsWith("/") ? path : `/${path}`}`);
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }

  let res: Response;
  try {
    res = await fetch(url, { next, cache, headers: { accept: "application/json" } });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Can't reach KrishiHaat right now. Please try again shortly.");
  }

  const body = (await res.json().catch(() => null)) as ({ data?: T } & ServerErrorBody) | null;
  if (!res.ok) {
    throw new ApiError(res.status, body?.errorCode ?? "ERROR", body?.message ?? "Something went wrong", body?.errors ?? []);
  }
  return body?.data as T;
}
