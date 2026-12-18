"use client";

import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/errors";
import type { AdminUser } from "@/types/domain";
import { useSetVerification } from "../api";
import { useT } from "@/i18n/t";

/**
 * Verify (one click, reversible) or Remove verification (confirm first: the operator immediately
 * loses the right to list, edit and dispatch batches). PATCH /admin/users/:id/verify.
 */
export function VerifyButton({ user, size = "lg" }: { user: AdminUser; size?: "lg" | "default" }) {
  const verify = useSetVerification();
  const { t } = useT();

  if (!user.isVerified) {
    return (
      <Button
        size={size}
        disabled={verify.isPending}
        aria-busy={verify.isPending}
        onClick={() =>
          verify.mutate(
            { id: user._id, isVerified: true },
            {
              onSuccess: () => toast.success(t("{name} is verified", { name: user.name }), { description: t("They can list batches now.") }),
              onError: (err) => toast.error(t(errorMessage(err))),
            },
          )
        }
      >
        {verify.isPending ? t("Verifying…") : size === "lg" ? t("Verify operator") : t("Verify")}
      </Button>
    );
  }

  return (
    <ConfirmDialog
      trigger={
        <Button variant="outline" size={size} className="border-khata-300 font-semibold text-khata-700 hover:bg-khata-50">
          {t("Remove verification")}
        </Button>
      }
      title={t("Remove {name}'s verification?", { name: user.name })}
      description="They keep their account and batches, but can't add, edit, cancel or dispatch batches until you verify them again."
      confirmLabel="Remove verification"
      pendingLabel="Removing…"
      onConfirm={async () => {
        try {
          await verify.mutateAsync({ id: user._id, isVerified: false });
          toast.success(t("{name} is no longer verified", { name: user.name }));
        } catch (err) {
          toast.error(t(errorMessage(err)));
          throw err;
        }
      }}
    />
  );
}
