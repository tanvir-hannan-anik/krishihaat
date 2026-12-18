"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./EmptyState";

/** Shared body for error.tsx boundaries: Moyna "sorry", Try again (re-renders the segment), Home. */
export function RouteError({ error, retry, homeHref = "/" }: { error: unknown; retry: () => void; homeHref?: string }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String((error as { digest?: string }).digest ?? "") : "";

  return (
    <div role="alert" className="flex flex-1 flex-col justify-center">
      <EmptyState
        pose="sorry"
        title="Something went wrong"
        description={
          <>
            This page hit a problem while loading. Try again, and if it keeps happening come back in a few minutes.
            {digest && <span className="mt-2 block text-xs">Reference: {digest}</span>}
          </>
        }
        actions={
          <>
            <Button size="xl" onClick={() => retry()}>
              Try again
            </Button>
            <Button asChild size="xl" variant="outline-brand">
              <Link href={homeHref}>{homeHref === "/" ? "Back to home" : "Back to dashboard"}</Link>
            </Button>
          </>
        }
      />
    </div>
  );
}
