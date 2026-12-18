"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "../auth-errors";
import { useT } from "@/i18n/t";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.56c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.77c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

/**
 * "Continue with Google" through BetterAuth. Google returns to
 * <this origin>/api/auth/callback/google (rewritten to the server), and the user then lands on
 * `redirectTo`, or /dashboard which forwards to their role's dashboard.
 * Google sign-ups always get the "user" (buyer) role (enforced on the server).
 */
export function GoogleButton({ redirectTo, label = "Continue with Google" }: { redirectTo: string; label?: string }) {
  const [pending, setPending] = useState(false);
  const { t } = useT();

  const onClick = async () => {
    setPending(true);
    const origin = window.location.origin;
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: origin + redirectTo,
      errorCallbackURL: origin + "/login?error=google",
    });
    // On success the browser is already navigating to Google.
    if (error) {
      setPending(false);
      toast.error(authErrorMessage(error, "Google sign-in is unavailable right now."));
    }
  };

  return (
    <Button type="button" variant="outline" size="xl" className="w-full border-line bg-white text-ink hover:bg-page" onClick={onClick} disabled={pending}>
      {pending ? <Loader2 className="size-5 animate-spin" /> : <GoogleIcon />}
      {pending ? t("Opening Google…") : t(label)}
    </Button>
  );
}
