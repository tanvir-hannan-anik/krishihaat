import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { safeRedirect } from "@/constants/routes";

const API_URL = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

/**
 * Route gate (runs before rendering).
 *
 * Protected routes (/dashboard, /payment): OPTIMISTIC check, cookie present or not.
 *   No cookie → /login?redirect=<path>. The dashboard layout then validates the session for real.
 * Auth pages (/login, /register): VALIDATED check (one get-session call) so a logged-in user
 *   goes to their dashboard, while a stale/expired cookie never causes a redirect loop.
 *
 * The current path is forwarded as `x-pathname` so server layouts can build ?redirect= links.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasCookie = Boolean(getSessionCookie(request));

  const isAuthPage = pathname === "/login" || pathname === "/register";
  if (isAuthPage) {
    if (hasCookie && (await hasValidSession(request))) {
      const wanted = safeRedirect(request.nextUrl.searchParams.get("redirect"));
      return NextResponse.redirect(new URL(wanted ?? "/dashboard", request.url));
    }
    return NextResponse.next();
  }

  if (!hasCookie) {
    const login = new URL("/login", request.url);
    login.searchParams.set("redirect", pathname + search);
    return NextResponse.redirect(login);
  }

  const headers = new Headers(request.headers);
  headers.set("x-pathname", pathname + search);
  return NextResponse.next({ request: { headers } });
}

async function hasValidSession(request: NextRequest) {
  try {
    const res = await fetch(`${API_URL}/api/auth/get-session`, {
      headers: { cookie: request.headers.get("cookie") ?? "" },
      cache: "no-store",
    });
    return res.ok && Boolean(((await res.json()) as { user?: unknown } | null)?.user);
  } catch {
    return false;
  }
}

/**
 * /login and /register skip the proxy for router PREFETCHES (e.g. a "Log in" link still on screen
 * right after signing in): a redirected prefetch is unusable and surfaces as a failed RSC request.
 * Next strips `next-router-prefetch` from request.headers inside the proxy, so this can only be
 * decided in the matcher. Real navigations still run the check; GuestOnly covers cached pages.
 */
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/payment/:path*",
    { source: "/login", missing: [{ type: "header", key: "next-router-prefetch" }] },
    { source: "/register", missing: [{ type: "header", key: "next-router-prefetch" }] },
  ],
};
