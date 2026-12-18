"use client";

import { authClient } from "@/lib/auth-client";

/**
 * Access-token cache for the Express API (Challenge 2).
 *
 * The token is a BetterAuth JWT (EdDSA, 15 min) from GET /api/auth/token, obtained with the
 * user's first-party session cookie. It is kept in memory only (never localStorage) and refreshed
 * ~60 s before it expires. Concurrent callers share one in-flight request.
 */
let cached: { token: string; exp: number } | null = null;
let inflight: Promise<string | null> | null = null;

const decodeExp = (token: string): number => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]!.replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
};

export async function getAccessToken(): Promise<string | null> {
  if (cached && cached.exp - Date.now() > 60_000) return cached.token;
  inflight ??= authClient
    .token()
    .then(({ data }) => {
      const token = data?.token ?? null;
      cached = token ? { token, exp: decodeExp(token) } : null;
      return token;
    })
    .catch(() => null)
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export function clearAccessToken() {
  cached = null;
}
