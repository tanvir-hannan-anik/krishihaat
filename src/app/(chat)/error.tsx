"use client";

import { RouteError } from "@/components/shared/RouteError";

/** Errors on the Ask Moyna page; the navbar stays on screen. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <RouteError error={error} retry={retry} />;
}
