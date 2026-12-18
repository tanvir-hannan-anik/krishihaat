"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Home, ImageIcon, Lock, MapPin, Phone, Sprout } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DistrictSelect } from "@/components/shared/DistrictSelect";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { DISTRICTS } from "@/constants/districts";
import { DASHBOARD_EYEBROW } from "@/constants/nav";
import { ROLE_LABEL } from "@/constants/routes";
import { authErrorMessage } from "@/features/auth/auth-errors";
import { FormField, fieldInputClass } from "@/features/auth/components/FormField";
import { BD_PHONE_REGEX } from "@/features/auth/schemas";
import { useMe, userKeys } from "@/features/user/api";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { MeProfile } from "@/types/auth";
import { useT } from "@/i18n/t";


/** Client mirror of the server's update-user rules (auth.validation.ts). */
const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(80, "Keep it under 80 characters."),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(BD_PHONE_REGEX, "Enter a Bangladeshi mobile number, e.g. 01712345678.")),
  district: z.enum(DISTRICTS as [string, ...string[]], { error: "Choose your district." }),
  address: z.string().trim().max(300, "Keep it under 300 characters."),
  farmName: z.string().trim().max(120, "Keep it under 120 characters."),
  image: z.union([z.literal(""), z.url({ protocol: /^https?$/, error: "Paste a photo link that starts with http:// or https://." }).max(2048)]),
});
type Input_ = z.input<typeof schema>;
type Values = z.output<typeof schema>;
const FIELDS = ["name", "phone", "district", "address", "farmName", "image"] as const;

/**
 * /dashboard/profile (R1), every role, kit 50. Reads GET /users/me; saves through BetterAuth
 * update-user, which refreshes the session, so the top bar and sidebar show the change at once.
 * Email, role and verification are read-only (the server rejects changes with 403).
 */
export function ProfileView() {
  const { data: me, isPending, isError, error, refetch } = useMe();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={me ? DASHBOARD_EYEBROW[me.role] : "Dashboard"} title="Profile" />
      {isPending ? (
        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          <Skeleton className="h-96 rounded-lg" />
          <Skeleton className="h-[560px] rounded-lg" />
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          <ProfileCard me={me} />
          <ProfileForm key={me.id + (me.name ?? "")} me={me} />
        </div>
      )}
    </div>
  );
}

function ProfileCard({ me }: { me: MeProfile }) {
  const { t, lang, place } = useT();
  const memberSince = new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", { month: "long", year: "numeric", timeZone: "Asia/Dhaka" });
  return (
    <section aria-label={t("Your account")} className="h-fit rounded-lg border border-line bg-white p-6 text-center">
      <UserAvatar name={me.name} image={me.image} role={me.role} className="mx-auto size-28 text-3xl" />
      <h2 className="mt-4 font-display text-2xl font-bold text-ink">{me.name}</h2>
      <p className="text-sm break-all text-muted-foreground">{me.email}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <StatusBadge status={`role_${me.role}`} />
        {me.role === "operator" && <StatusBadge status={me.isVerified ? "verified" : "unverified"} />}
      </div>
      <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-left text-sm text-ink">
        {me.role === "operator" && me.farmName && (
          <li className="flex items-center gap-2.5">
            <Sprout className="size-4 shrink-0 text-muted-foreground" aria-hidden /> {me.farmName}
          </li>
        )}
        {(me.address || me.district) && (
          <li className="flex items-center gap-2.5">
            <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden /> {[me.address, me.district && place(me.district)].filter(Boolean).join(", ")}
          </li>
        )}
        {me.createdAt && (
          <li className="flex items-center gap-2.5">
            <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden /> {t("Member since {date}", { date: memberSince.format(new Date(me.createdAt)) })}
          </li>
        )}
      </ul>
    </section>
  );
}

function ProfileForm({ me }: { me: MeProfile }) {
  const qc = useQueryClient();
  const operator = me.role === "operator";
  const { t } = useT();
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<Input_, unknown, Values>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: me.name ?? "",
      phone: me.phone ?? "",
      district: me.district ?? "",
      address: me.address ?? "",
      farmName: me.farmName ?? "",
      image: me.image ?? "",
    },
  });
  const image = useWatch({ control, name: "image" });
  const name = useWatch({ control, name: "name" });

  const onSubmit = async (v: Values) => {
    if (operator && v.farmName.length < 2) {
      setError("farmName", { message: "Enter your farm or group name." });
      return;
    }
    const { error } = await authClient.updateUser({
      name: v.name,
      phone: v.phone,
      district: v.district,
      address: v.address,
      image: v.image || null,
      ...(operator ? { farmName: v.farmName } : {}),
    });
    if (error) {
      const field = (error as { field?: string }).field;
      const message = authErrorMessage(error, "Couldn't save your profile.");
      const target = FIELDS.find((f) => f === field);
      if (target) setError(target, { message });
      toast.error(message);
      return;
    }
    await qc.invalidateQueries({ queryKey: userKeys.me });
    reset(v);
    toast.success(t("Profile saved."));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-lg border border-line bg-white p-5 sm:p-8">
      <h2 className="font-display text-xl font-bold text-ink">{t("Edit profile")}</h2>
      <fieldset disabled={isSubmitting} className="mt-5 grid gap-4 sm:grid-cols-2">
        <FormField id="name" label="Full name" error={errors.name?.message}>
          <Input id="name" autoComplete="name" aria-invalid={Boolean(errors.name)} className={fieldInputClass} {...register("name")} />
        </FormField>
        <FormField id="phone" label="Phone" error={errors.phone?.message}>
          <div className="relative">
            <Phone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input id="phone" type="tel" autoComplete="tel" aria-invalid={Boolean(errors.phone)} className={cn(fieldInputClass, "pl-10")} {...register("phone")} />
          </div>
        </FormField>
        <Locked id="email" label="Email" value={me.email} hint={t("Your login email can't be changed.")} />
        <Locked id="role" label="Account type" value={t(ROLE_LABEL[me.role])} hint={operator ? (me.isVerified ? t("Verified by KrishiHaat.") : t("Waiting for an admin to verify you.")) : undefined} />
        <FormField id="district" label="District" error={errors.district?.message}>
          <Controller
            control={control}
            name="district"
            render={({ field }) => <DistrictSelect id="district" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={Boolean(errors.district)} disabled={isSubmitting} />}
          />
        </FormField>
        {operator ? (
          <FormField id="farmName" label="Farm or group name" error={errors.farmName?.message}>
            <div className="relative">
              <Sprout className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input id="farmName" aria-invalid={Boolean(errors.farmName)} className={cn(fieldInputClass, "pl-10")} {...register("farmName")} />
            </div>
          </FormField>
        ) : (
          <div className="hidden sm:block" />
        )}
        <div className="sm:col-span-2">
          <FormField id="address" label="Address" error={errors.address?.message}>
            <div className="relative">
              <Home className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input id="address" autoComplete="street-address" placeholder={t("House, road, area")} aria-invalid={Boolean(errors.address)} className={cn(fieldInputClass, "pl-10")} {...register("address")} />
            </div>
          </FormField>
        </div>
        <div className="sm:col-span-2">
          <FormField
            id="image"
            label="Photo link"
            error={errors.image?.message}
            hint={<p className="text-xs text-muted-foreground">{t("A direct link to your photo (for example from ImgBB). Leave it empty to show your initials.")}</p>}
          >
            <div className="flex items-center gap-3">
              <UserAvatar name={name} image={/^https?:\/\//.test(image ?? "") ? image : null} role={me.role} className="size-12" />
              <div className="relative flex-1">
                <ImageIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <Input id="image" type="url" inputMode="url" placeholder="https://i.ibb.co/…/me.jpg" aria-invalid={Boolean(errors.image)} className={cn(fieldInputClass, "pl-10")} {...register("image")} />
              </div>
            </div>
          </FormField>
        </div>
      </fieldset>
      <div className="mt-6 flex justify-end gap-3">
        <Button type="button" variant="ghost" size="xl" disabled={!isDirty || isSubmitting} onClick={() => reset()}>
          {t("Undo changes")}
        </Button>
        <Button type="submit" size="xl" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? t("Saving…") : t("Save changes")}
        </Button>
      </div>
    </form>
  );
}

function Locked({ id, label, value, hint }: { id: string; label: string; value: string; hint?: string }) {
  return (
    <FormField id={id} label={label} hint={hint && <p className="text-xs text-muted-foreground">{hint}</p>}>
      <div className="relative">
        <Input id={id} value={value} readOnly aria-readonly className={cn(fieldInputClass, "truncate bg-sunk pr-9 text-ink/80")} />
        <Lock className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" aria-label="Can't be changed / পরিবর্তন করা যাবে না" />
      </div>
    </FormField>
  );
}
