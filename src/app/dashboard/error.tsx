"use client";

import { RouteError } from "@/components/shared/RouteError";

/** Errors in dashboard pages; the sidebar and top bar stay on screen. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <RouteError error={error} retry={retry} homeHref="/dashboard" />;
}
