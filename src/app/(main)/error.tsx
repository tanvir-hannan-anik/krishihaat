"use client";

import { RouteError } from "@/components/shared/RouteError";

/** Errors in public pages; the navbar and footer stay on screen. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <RouteError error={error} retry={retry} />;
}
