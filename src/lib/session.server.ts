import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import type { SessionUser } from "@/types/auth";
import { serverApiUrl } from "./env";

/**
 * Reads the BetterAuth session on the server (server components, layouts).
 * Forwards the browser's first-party cookies to the Express API's /api/auth/get-session.
 * Returns null when logged out or when the session is invalid/expired.
 *
 * Wrapped in React cache(): the dashboard layout and the role layout share one lookup per request.
 * Cache Components: this reads request cookies, so callers must render inside <Suspense>.
 */
export const getServerSession = cache(async (): Promise<{ user: SessionUser } | null> => {
  const cookieHeader = (await cookies()).toString();
  if (!cookieHeader) return null;
  try {
    const res = await fetch(`${serverApiUrl()}/api/auth/get-session`, {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { user?: SessionUser } | null;
    return body?.user ? { user: body.user } : null;
  } catch {
    return null; // API unreachable → treated as logged out; the page shows the login screen
  }
});
