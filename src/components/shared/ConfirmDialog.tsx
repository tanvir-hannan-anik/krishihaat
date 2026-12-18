"use client";

import { useState, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Tx } from "@/i18n/t";

/**
 * Confirmation before every delete / cancel / irreversible action (L9), in the kit's
 * "Cancel batch" dialog style: outline "keep" button + red confirm button.
 *
 * `onConfirm` may be async: the dialog stays open with a pending label until it settles, then
 * closes on success. Throwing keeps it open (the caller shows the error toast).
 * Use it uncontrolled with `trigger`, or controlled with `open` / `onOpenChange`.
 */
export function ConfirmDialog({
  trigger,
  open: openProp,
  onOpenChange,
  title,
  description,
  children,
  confirmLabel = "Confirm",
  pendingLabel = "Working…",
  cancelLabel = "Keep it",
  tone = "danger",
  confirmDisabled,
  onConfirm,
}: {
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** Extra content (e.g. a reason field) between the text and the buttons. */
  children?: ReactNode;
  confirmLabel?: string;
  pendingLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "default";
  confirmDisabled?: boolean;
  onConfirm: () => unknown | Promise<unknown>;
}) {
  const [innerOpen, setInnerOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const open = openProp ?? innerOpen;
  const setOpen = (next: boolean) => {
    if (pending) return; // don't close mid-request
    if (openProp === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const confirm = async () => {
    setPending(true);
    try {
      await onConfirm();
      setPending(false);
      if (openProp === undefined) setInnerOpen(false);
      onOpenChange?.(false);
    } catch {
      setPending(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
      <AlertDialogContent className="gap-5 rounded-xl p-6 data-[size=default]:sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-2xl font-bold text-ink"><Tx>{title}</Tx></AlertDialogTitle>
          {description && <AlertDialogDescription className="text-base text-ink/80"><Tx>{description}</Tx></AlertDialogDescription>}
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
          <AlertDialogCancel variant="outline-brand" size="lg" disabled={pending}>
            <Tx>{cancelLabel}</Tx>
          </AlertDialogCancel>
          <Button
            variant={tone === "danger" ? "danger" : "default"}
            size="lg"
            disabled={pending || confirmDisabled}
            aria-busy={pending}
            onClick={() => void confirm()}
          >
            <Tx>{pending ? pendingLabel : confirmLabel}</Tx>
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
