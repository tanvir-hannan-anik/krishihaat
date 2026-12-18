"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { roleHome, safeRedirect } from "@/constants/routes";
import { clearAccessToken } from "@/lib/api/token";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { authErrorMessage, oauthErrorMessage } from "../auth-errors";
import { loginSchema, type LoginValues } from "../schemas";
import { fieldInputClass, FormField } from "./FormField";
import { GoogleButton } from "./GoogleButton";
import { useT } from "@/i18n/t";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = safeRedirect(params.get("redirect"));
  const oauthError = oauthErrorMessage(params.get("error"));
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  useEffect(() => {
    if (oauthError) toast.error(oauthError, { id: "oauth-error" });
  }, [oauthError]);

  const { t } = useT();
  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    const { data, error } = await authClient.signIn.email({ email: values.email, password: values.password });
    if (error) {
      const message = authErrorMessage(error);
      setFormError(message);
      toast.error(message);
      return;
    }
    clearAccessToken(); // any token cached for a previous account is dropped
    toast.success(t("Welcome back, {name}!", { name: data.user.name.split(" ")[0] }));
    router.replace(redirectTo ?? roleHome(data.user.role));
    router.refresh();
  };

  return (
    <div>
      <h1 className="font-display text-4xl font-bold tracking-tight text-ink">{t("Log in")}</h1>
      <p className="mt-2 text-muted-foreground">{t("Welcome back. Pick up where your harvest left off.")}</p>

      <div className="mt-8">
        <GoogleButton redirectTo={redirectTo ?? "/dashboard"} />
      </div>

      <div className="my-6 flex items-center gap-4 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-line" />
        {t("or")}
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <FormField id="email" label="Email" error={errors.email?.message}>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={cn(fieldInputClass, "pl-11")}
              {...register("email")}
            />
          </div>
        </FormField>

        <FormField id="password" label="Password" error={errors.password?.message}>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder={t("Your password")}
              aria-invalid={Boolean(errors.password || formError)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={cn(fieldInputClass, "pr-11 pl-11")}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-ink"
              aria-label={showPassword ? t("Hide password") : t("Show password")}
            >
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        </FormField>

        {formError && (
          <p role="alert" className="rounded-lg border border-khata-300 bg-khata-50 px-3 py-2 text-sm text-khata-700">
            {t(formError)}
          </p>
        )}

        <Button type="submit" size="xl" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-5 animate-spin" />}
          {isSubmitting ? t("Logging in…") : t("Log in")}
        </Button>
      </form>

      <p className="mt-8 text-center text-muted-foreground">
        {t("New to KrishiHaat?")}{" "}
        <Link
          href={redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : "/register"}
          className="font-semibold text-paddy-800 underline-offset-4 hover:underline"
        >
          {t("Create an account")}
        </Link>
      </p>
    </div>
  );
}
