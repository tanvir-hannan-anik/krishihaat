"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, ImageIcon, Leaf, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DistrictSelect } from "@/components/shared/DistrictSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { CROP_CATEGORIES } from "@/constants/categories";
import { DISTRICTS } from "@/constants/districts";
import { FormField, fieldInputClass } from "@/features/auth/components/FormField";
import { useActiveCrops } from "@/features/crops/api";
import { BatchCard } from "@/features/batches/components/BatchCard";
import { useNow } from "@/hooks/useNow";
import { applyFieldErrors } from "@/lib/api/form-errors";
import { errorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import type { MeProfile } from "@/types/auth";
import type { Batch, BatchInput, OwnBatch } from "@/types/domain";
import { useCreateBatch, useUpdateBatch } from "../api";
import { useT } from "@/i18n/t";

const whole = (label: string, min: number) =>
  z.number({ error: `Enter the ${label}.` }).int(`Use a whole number for the ${label}.`).min(min, min === 0 ? `The ${label} can't be negative.` : `The ${label} must be at least ${min}.`).max(1_000_000);

/** Client mirror of the server's batch rules (batch.validation.ts); the server checks everything again. */
const schema = z
  .object({
    cropId: z.string().min(1, "Choose the crop."),
    title: z.string().trim().min(5, "Use at least 5 characters.").max(120, "Keep it under 120 characters."),
    description: z.string().trim().min(10, "Tell buyers a little more (10+ characters).").max(2000, "Keep it under 2000 characters."),
    image: z.url({ protocol: /^https?$/, error: "Paste an image link that starts with http:// or https://." }).max(500),
    district: z.enum(DISTRICTS as [string, ...string[]], { error: "Choose the district." }),
    harvestDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick the harvest date."),
    totalKg: whole("total kg", 1),
    pricePerKg: whole("price per kg", 1),
    minOrderKg: whole("minimum order", 1),
    deliveryCharge: whole("delivery charge", 0),
  })
  .refine((v) => v.minOrderKg <= v.totalKg, { message: "The minimum order can't be more than the total kg.", path: ["minOrderKg"] });

type Values = z.infer<typeof schema>;
const FIELDS = ["cropId", "title", "description", "image", "district", "harvestDate", "totalKg", "pricePerKg", "minOrderKg", "deliveryCharge"] as const;

const dhakaDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" });
/** ISO date → "YYYY-MM-DD" as the calendar day in Bangladesh. */
const toDay = (iso: string | number) => dhakaDay.format(new Date(iso));

/**
 * Add a batch (O2) and Edit a batch (O3), kit 31. Create sends every field; edit sends only what
 * changed (PATCH), and the crop is locked. The preview is the public card as buyers will see it.
 */
export function BatchForm({ me, batch }: { me: MeProfile; batch?: OwnBatch }) {
  const router = useRouter();
  const { t } = useT();
  const now = useNow();
  const crops = useActiveCrops();
  const create = useCreateBatch();
  const update = useUpdateBatch(batch?._id ?? "");
  const editing = Boolean(batch);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, dirtyFields, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: batch
      ? {
          cropId: batch.cropId,
          title: batch.title,
          description: batch.description,
          image: batch.image,
          district: batch.district,
          harvestDate: toDay(batch.harvestDate),
          totalKg: batch.totalKg,
          pricePerKg: batch.pricePerKg,
          minOrderKg: batch.minOrderKg,
          deliveryCharge: batch.deliveryCharge,
        }
      : { cropId: "", title: "", description: "", image: "", district: me.district ?? "", harvestDate: "", deliveryCharge: 0 },
  });
  const values = useWatch({ control });
  const busy = isSubmitting || create.isPending || update.isPending;
  const tomorrow = now ? toDay(now + 86_400_000) : undefined;

  const onSubmit = async (v: Values) => {
    try {
      if (batch) {
        const changed = Object.fromEntries(FIELDS.filter((f) => f !== "cropId" && dirtyFields[f]).map((f) => [f, v[f]])) as Partial<Omit<BatchInput, "cropId">>;
        if (Object.keys(changed).length === 0) {
          toast.info(t("Nothing changed yet."));
          return;
        }
        await update.mutateAsync(changed);
        toast.success(t("Batch updated."));
      } else {
        await create.mutateAsync(v);
        toast.success(t("Batch published. Buyers can reserve it now."));
      }
      router.push("/dashboard/operator/my-batches");
    } catch (err) {
      const onField = applyFieldErrors(err, setError, FIELDS);
      toast.error(onField ? t("Please fix the highlighted fields.") : t(errorMessage(err)));
    }
  };

  const crop = crops.data?.find((c) => c._id === values.cropId);
  const preview: Batch = {
    _id: batch?._id ?? "preview",
    cropId: values.cropId ?? "",
    cropName: crop?.name ?? batch?.cropName ?? "Crop",
    category: crop?.category ?? batch?.category ?? "Fruit",
    title: values.title || t("Your batch title"),
    description: values.description ?? "",
    image: values.image && /^https?:\/\//.test(values.image) ? values.image : "",
    district: values.district || "District",
    harvestDate: values.harvestDate ? `${values.harvestDate}T00:00:00+06:00` : new Date(now || 0).toISOString(),
    totalKg: Number(values.totalKg) || 0,
    availableKg: Math.max(0, (Number(values.totalKg) || 0) - (batch?.soldKg ?? 0)),
    pricePerKg: Number(values.pricePerKg) || 0,
    minOrderKg: Number(values.minOrderKg) || 1,
    deliveryCharge: Number(values.deliveryCharge) || 0,
    status: "open",
    operatorName: me.name,
    farmName: me.farmName ?? me.name,
    createdAt: "",
    soldKg: batch?.soldKg ?? 0,
    isSoldOut: false,
    isOrderable: true,
  };

  const numberField = (name: "totalKg" | "pricePerKg" | "minOrderKg" | "deliveryCharge", label: string, hint?: string) => (
    <FormField id={name} label={label} error={errors[name]?.message} hint={hint && <p className="text-xs text-muted-foreground">{t(hint)}</p>}>
      <Input id={name} type="number" inputMode="numeric" min={name === "deliveryCharge" ? 0 : 1} step={1} disabled={busy} aria-invalid={Boolean(errors[name])} className={fieldInputClass} {...register(name, { valueAsNumber: true })} />
    </FormField>
  );

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8 rounded-lg border border-line bg-white p-5 sm:p-8" aria-busy={busy}>
        <fieldset className="space-y-4" disabled={busy}>
          <legend className="font-display text-xl font-bold text-ink">{t("What are you harvesting?")}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {editing ? (
              <FormField id="cropId" label="Crop" hint={<p className="text-xs text-muted-foreground">{t("The crop can't be changed after listing.")}</p>}>
                <div className="relative">
                  <Input id="cropId" value={batch!.cropName} readOnly aria-readonly className={cn(fieldInputClass, "bg-sunk pr-9")} />
                  <Lock className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                </div>
              </FormField>
            ) : (
              <FormField id="cropId" label="Crop" error={errors.cropId?.message}>
                {crops.isPending ? (
                  <Skeleton className="h-12 w-full" />
                ) : (
                  <Controller
                    control={control}
                    name="cropId"
                    render={({ field }) => (
                      <Select value={field.value || undefined} onValueChange={field.onChange}>
                        <SelectTrigger id="cropId" onBlur={field.onBlur} aria-invalid={Boolean(errors.cropId)} className={cn(fieldInputClass, "h-12! w-full")}>
                          <span className="flex min-w-0 items-center gap-2.5">
                            <Leaf className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                            <SelectValue placeholder={crops.isError ? t("Crops didn't load") : t("Choose a crop")} />
                          </span>
                        </SelectTrigger>
                        <SelectContent position="popper" className="max-h-72">
                          {CROP_CATEGORIES.map((cat) => {
                            const list = crops.data?.filter((c) => c.category === cat) ?? [];
                            return list.length ? (
                              <SelectGroup key={cat}>
                                <SelectLabel>{t(cat)}</SelectLabel>
                                {list.map((c) => (
                                  <SelectItem key={c._id} value={c._id}>
                                    {c.name}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            ) : null;
                          })}
                        </SelectContent>
                      </Select>
                    )}
                  />
                )}
              </FormField>
            )}
            <FormField id="district" label="District" error={errors.district?.message}>
              <Controller
                control={control}
                name="district"
                render={({ field }) => <DistrictSelect id="district" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={Boolean(errors.district)} disabled={busy} />}
              />
            </FormField>
          </div>

          <FormField id="title" label="Title buyers will see" error={errors.title?.message}>
            <Input id="title" placeholder="Himsagar mango, early pick" aria-invalid={Boolean(errors.title)} className={fieldInputClass} {...register("title")} />
          </FormField>

          <FormField id="description" label="Description" error={errors.description?.message}>
            <Textarea
              id="description"
              rows={5}
              placeholder={t("How it is grown, picked and packed.")}
              aria-invalid={Boolean(errors.description)}
              className="min-h-32 rounded-lg border-line bg-white text-base text-ink focus-visible:border-paddy-600 focus-visible:ring-paddy-600/20 aria-invalid:border-khata-600"
              {...register("description")}
            />
          </FormField>

          <FormField
            id="image"
            label="Photo link"
            error={errors.image?.message}
            hint={<p className="text-xs text-muted-foreground">{t("Paste a direct link to a photo of the crop (for example from ImgBB).")}</p>}
          >
            <div className="relative">
              <ImageIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input id="image" type="url" inputMode="url" placeholder="https://i.ibb.co/…/mango.jpg" aria-invalid={Boolean(errors.image)} className={cn(fieldInputClass, "pl-10")} {...register("image")} />
            </div>
          </FormField>
        </fieldset>

        <fieldset className="space-y-4" disabled={busy}>
          <legend className="font-display text-xl font-bold text-ink">{t("Kilos, price and dates")}</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField id="harvestDate" label="Harvest date" error={errors.harvestDate?.message}>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <Input id="harvestDate" type="date" min={tomorrow} aria-invalid={Boolean(errors.harvestDate)} className={cn(fieldInputClass, "pl-10")} {...register("harvestDate")} />
              </div>
            </FormField>
            {numberField("totalKg", "Total kg", editing && batch!.soldKg > 0 ? t("At least {n} (already sold)", { n: batch!.soldKg }) : undefined)}
            {numberField("pricePerKg", "Price per kg (৳)")}
            {numberField("minOrderKg", "Minimum order (kg)")}
            {numberField("deliveryCharge", "Delivery charge (৳)", "Flat, once per order")}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-6">
          <Button type="button" variant="ghost" size="xl" onClick={() => router.back()} disabled={busy}>
            {t("Cancel")}
          </Button>
          <Button type="submit" size="xl" disabled={busy} aria-busy={busy}>
            {busy ? t("Saving…") : editing ? t("Save changes") : t("Publish batch")}
          </Button>
        </div>
      </form>

      <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start" aria-label={t("Preview")}>
        <p className="text-sm font-semibold text-muted-foreground">{t("How buyers will see it")}</p>
        <div inert className="pointer-events-none select-none">
          <BatchCard batch={preview} now={now} />
        </div>
        <div className="rounded-lg border border-line bg-white p-5 text-sm">
          <p className="text-muted-foreground">{t("Listed as")}</p>
          <p className="mt-1 font-semibold text-ink">
            {me.name}, {me.email}
          </p>
          <p className="text-muted-foreground">{me.farmName}</p>
        </div>
      </aside>
    </div>
  );
}
