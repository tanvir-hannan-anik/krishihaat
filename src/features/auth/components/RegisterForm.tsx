"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Loader2, ShoppingBasket, Sprout } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DISTRICTS_BY_DIVISION } from "@/constants/districts";
import { roleHome, safeRedirect } from "@/constants/routes";
import { clearAccessToken } from "@/lib/api/token";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { authErrorMessage } from "../auth-errors";
import { registerSchema, type RegisterInput, type RegisterValues } from "../schemas";
import { fieldInputClass, FormField } from "./FormField";
import { GoogleButton } from "./GoogleButton";
import { PasswordChecklist } from "./PasswordChecklist";
import { useT } from "@/i18n/t";

const ACCOUNT_TYPES = [
  { value: "user", title: "I want to buy", body: "Reserve harvest for my family.", icon: ShoppingBasket },
  { value: "operator", title: "I want to sell", body: "List my group's harvest as batches.", icon: Sprout },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = safeRedirect(params.get("redirect"));
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput, unknown, RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { accountType: params.get("as") === "operator" ? "operator" : "user", name: "", phone: "", email: "", district: "", farmName: "", password: "" },
    mode: "onTouched",
  });

  const accountType = useWatch({ control, name: "accountType" });
  const password = useWatch({ control, name: "password" }) ?? "";
  const isOperator = accountType === "operator";

  const { t, place } = useT();
  const onSubmit = async (values: RegisterValues) => {
    setFormError(null);
    // `role` is only a request: the server accepts "user" | "operator" and turns anything else into "user".
    const { data, error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      role: values.accountType,
      phone: values.phone,
      district: values.district,
      ...(values.accountType === "operator" ? { farmName: values.farmName } : {}),
    });

    if (error) {
      const message = authErrorMessage(error);
      const field = (error as { field?: string }).field;
      const known = ["name", "email", "password", "phone", "district", "farmName"] as const;
      const match = known.find((k) => k === field);
      if (match) setError(match, { message });
      else if (error.code?.startsWith("USER_ALREADY_EXISTS")) setError("email", { message });
      else setFormError(message);
      toast.error(message);
      return;
    }

    clearAccessToken();
    toast.success(
      values.accountType === "operator"
        ? t("Seller account created. Our team will verify your group soon.")
        : t("Welcome to KrishiHaat, {name}!", { name: data.user.name.split(" ")[0] }),
    );
    router.replace(redirectTo ?? roleHome(data.user.role));
    router.refresh();
  };

  return (
    <div>
      <h1 className="font-display text-4xl font-bold tracking-tight text-ink">{t("Create your account")}</h1>
      <p className="mt-2 text-muted-foreground">{t("Buy straight from farmer groups, or sell your group's harvest.")}</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        <Controller
          control={control}
          name="accountType"
          render={({ field }) => (
            <RadioGroup value={field.value} onValueChange={field.onChange} className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label={t("Account type")}>
              {ACCOUNT_TYPES.map(({ value, title, body, icon: Icon }) => {
                const active = field.value === value;
                return (
                  <label
                    key={value}
                    htmlFor={`type-${value}`}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition-colors",
                      active ? "border-paddy-700 bg-paddy-50" : "border-line bg-white hover:border-paddy-300",
                    )}
                  >
                    <RadioGroupItem id={`type-${value}`} value={value} className="mt-1" />
                    <span>
                      <span className="flex items-center gap-1.5 font-semibold text-ink">
                        <Icon className="size-4 text-paddy-700" aria-hidden />
                        {t(title)}
                      </span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">{t(body)}</span>
                    </span>
                  </label>
                );
              })}
            </RadioGroup>
          )}
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField id="name" label="Full name" error={errors.name?.message}>
            <Input id="name" autoComplete="name" placeholder="Rahima Begum" aria-invalid={Boolean(errors.name)} className={fieldInputClass} {...register("name")} />
          </FormField>
          <FormField id="phone" label="Phone" error={errors.phone?.message}>
            <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01712345678" aria-invalid={Boolean(errors.phone)} className={fieldInputClass} {...register("phone")} />
          </FormField>
        </div>

        <FormField id="email" label="Email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={Boolean(errors.email)} className={fieldInputClass} {...register("email")} />
        </FormField>

        <div className={cn("grid grid-cols-1 gap-5", isOperator && "sm:grid-cols-2")}>
          <FormField id="district" label="District" error={errors.district?.message}>
            <Controller
              control={control}
              name="district"
              render={({ field }) => (
                <Select value={field.value ?? ""} onValueChange={field.onChange}>
                  <SelectTrigger id="district" aria-invalid={Boolean(errors.district)} onBlur={field.onBlur} className={cn(fieldInputClass, "w-full data-[size=default]:h-12")}>
                    <SelectValue placeholder={t("Choose district")} />
                  </SelectTrigger>
                  <SelectContent position="popper" className="max-h-72">
                    {Object.entries(DISTRICTS_BY_DIVISION).map(([division, districts]) => (
                      <SelectGroup key={division}>
                        <SelectLabel>{t("{d} division", { d: division })}</SelectLabel>
                        {[...districts].sort().map((d) => (
                          <SelectItem key={d} value={d}>
                            {place(d)}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          {isOperator && (
            <FormField id="farmName" label="Farm / group name" error={errors.farmName?.message}>
              <Input id="farmName" autoComplete="organization" placeholder="Rajshahi Mango Growers" aria-invalid={Boolean(errors.farmName)} className={fieldInputClass} {...register("farmName")} />
            </FormField>
          )}
        </div>

        <FormField id="password" label="Password" error={errors.password?.message} hint={<PasswordChecklist value={password} />}>
          <Input id="password" type="password" autoComplete="new-password" placeholder={t("Create a password")} aria-invalid={Boolean(errors.password)} className={fieldInputClass} {...register("password")} />
        </FormField>
        {errors.password && <PasswordChecklist value={password} />}

        {isOperator && (
          <p className="flex gap-2 rounded-lg border border-turmeric-300 bg-turmeric-50 px-3 py-2.5 text-sm text-ink">
            <Info className="mt-0.5 size-4 shrink-0 text-turmeric-700" aria-hidden />
            {t("Seller accounts are checked by our team before you can list batches. You can log in and set up meanwhile.")}
          </p>
        )}

        {formError && (
          <p role="alert" className="rounded-lg border border-khata-300 bg-khata-50 px-3 py-2 text-sm text-khata-700">
            {t(formError)}
          </p>
        )}

        <Button type="submit" size="xl" variant={isOperator ? "reserve" : "default"} className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-5 animate-spin" />}
          {isSubmitting ? t("Creating account…") : isOperator ? t("Create seller account") : t("Create account")}
        </Button>
      </form>

      {!isOperator && (
        <>
          <div className="my-6 flex items-center gap-4 text-sm text-muted-foreground">
            <span className="h-px flex-1 bg-line" />
            {t("or")}
            <span className="h-px flex-1 bg-line" />
          </div>
          <GoogleButton redirectTo={redirectTo ?? "/dashboard"} label="Sign up with Google" />
          <p className="mt-2 text-center text-xs text-muted-foreground">{t("Google sign-up creates a buyer account.")}</p>
        </>
      )}

      <p className="mt-8 text-center text-muted-foreground">
        {t("Already have an account?")}{" "}
        <Link
          href={redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : "/login"}
          className="font-semibold text-paddy-800 underline-offset-4 hover:underline"
        >
          {t("Log in")}
        </Link>
      </p>
    </div>
  );
}
