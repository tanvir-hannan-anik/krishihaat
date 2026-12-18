"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/errors";
import { EmptyState } from "./EmptyState";
import { T } from "@/i18n/t";

/** Inline error for failed queries: Moyna's "sorry" pose, the server's message and a Retry button. */
export function ErrorState({
  error,
  onRetry,
  title = "That didn't load",
  compact,
}: {
  error?: unknown;
  onRetry?: () => void;
  title?: string;
  compact?: boolean;
}) {
  return (
    <div role="alert">
      <EmptyState
        compact={compact}
        pose="sorry"
        title={title}
        description={errorMessage(error)}
        actions={
          onRetry && (
            <Button variant="outline-brand" size="lg" onClick={onRetry}>
              <RotateCw /> <T>Try again</T>
            </Button>
          )
        }
      />
    </div>
  );
}
