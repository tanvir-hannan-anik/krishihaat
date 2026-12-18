"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { roleHome, safeRedirect } from "@/constants/routes";
import { useSession } from "@/lib/auth-client";

/**
 * Client-side half of "logged-in users never stay on /login or /register".
 * proxy.ts redirects real navigations on the server; this covers pages served from the router's
 * prefetch cache and sessions that appear after the page loaded (e.g. another tab logged in).
 */
export function GuestOnly({ children }: { children: ReactNode }) {
  const router = useRouter();
  const params = useSearchParams();
  const { data } = useSession();
  const done = useRef(false);
  const user = data?.user;

  useEffect(() => {
    if (!user || done.current) return;
    done.current = true;
    router.replace(safeRedirect(params.get("redirect")) ?? roleHome(user.role));
  }, [user, params, router]);

  return <>{children}</>;
}
