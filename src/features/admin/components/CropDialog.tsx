"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, ImageIcon } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Thumb } from "@/components/shared/Thumb";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CROP_CATEGORIES } from "@/constants/categories";
import { FormField, fieldInputClass } from "@/features/auth/components/FormField";
import { useCreateCrop, useUpdateCrop } from "@/features/crops/api";
import { errorMessage } from "@/lib/api/errors";
import { applyFieldErrors } from "@/lib/api/form-errors";
import { cn } from "@/lib/utils";
import type { AdminCrop, CropInput } from "@/types/domain";
import { useT } from "@/i18n/t";

/** Mirror of the server's crop rules (crop.validation.ts). */
const schema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters.").max(80, "Keep it under 80 characters."),
  category: z.enum(CROP_CATEGORIES, { error: "Choose a category." }),
  season: z.string().trim().max(60, "Keep it under 60 characters."),
  description: z.string().trim().max(500, "Keep it under 500 characters."),
  image: z.url({ protocol: /^https?$/, error: "Paste an image link that starts with http:// or https://." }),
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;
const FIELDS = ["name", "category", "season", "description", "image", "isActive"] as const;

/** Kit 41b "Add a crop" (and the same form for Edit). */
export function CropDialog({ open, onOpenChange, crop }: { open: boolean; onOpenChange: (open: boolean) => void; crop?: AdminCrop | null }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-xl p-6 sm:max-w-xl">
        {/* Remount per crop so the form starts from that crop's values. */}
        {open && <CropForm key={crop?._id ?? "new"} crop={crop ?? undefined} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function CropForm({ crop, onDone }: { crop?: AdminCrop; onDone: () => void }) {
  const create = useCreateCrop();
  const update = useUpdateCrop();
  const { t } = useT();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, dirtyFields, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: crop?.name ?? "",
      category: crop?.category,
      season: crop?.season ?? "",
      description: crop?.description ?? "",
      image: crop?.image ?? "",
      isActive: crop?.isActive ?? true,
    },
  });
  const image = useWatch({ control, name: "image" });
  const busy = isSubmitting || create.isPending || update.isPending;

  const onSubmit = async (v: Values) => {
    try {
      if (crop) {
        const body = Object.fromEntries(FIELDS.filter((f) => dirtyFields[f]).map((f) => [f, v[f]])) as Partial<CropInput>;
        if (Object.keys(body).length === 0) return onDone();
        await update.mutateAsync({ id: crop._id, body });
        toast.success(t("{name} saved.", { name: v.name }));
      } else {
        await create.mutateAsync({ ...v, season: v.season || undefined, description: v.description || undefined });
        toast.success(t("{name} added.", { name: v.name }), { description: v.isActive ? t("Operators can list it now.") : t("It stays hidden until you activate it.") });
      }
      onDone();
    } catch (err) {
      const onField = applyFieldErrors(err, setError, FIELDS);
      toast.error(onField ? t("Please fix the highlighted fields.") : t(errorMessage(err)));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <DialogHeader>
        <DialogTitle className="font-display text-2xl font-bold text-ink">{crop ? t("Edit {name}", { name: crop.name }) : t("Add a crop")}</DialogTitle>
        <DialogDescription>{t("Operators pick from active crops when they list a batch.")}</DialogDescription>
      </DialogHeader>

      <fieldset disabled={busy} className="space-y-4">
        <FormField id="crop-name" label="Name" error={errors.name?.message}>
          <Input id="crop-name" placeholder="Amrapali mango" aria-invalid={Boolean(errors.name)} className={fieldInputClass} {...register("name")} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="crop-category" label="Category" error={errors.category?.message}>
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="crop-category" onBlur={field.onBlur} aria-invalid={Boolean(errors.category)} className={cn(fieldInputClass, "h-12! w-full")}>
                    <SelectValue placeholder={t("Choose a category")} />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {CROP_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {t(c)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          <FormField id="crop-season" label="Season" error={errors.season?.message}>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input id="crop-season" placeholder="June to July" className={cn(fieldInputClass, "pl-10")} {...register("season")} />
            </div>
          </FormField>
        </div>
        <FormField id="crop-description" label="Short description" error={errors.description?.message}>
          <Textarea
            id="crop-description"
            rows={3}
            className="rounded-lg border-line bg-white text-base text-ink focus-visible:border-paddy-600 focus-visible:ring-paddy-600/20 aria-invalid:border-khata-600"
            aria-invalid={Boolean(errors.description)}
            {...register("description")}
          />
        </FormField>
        <FormField id="crop-image" label="Image link" error={errors.image?.message}>
          <div className="flex items-center gap-3">
            <Thumb src={/^https?:\/\//.test(image ?? "") ? image : null} className="size-12" />
            <div className="relative flex-1">
              <ImageIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input id="crop-image" type="url" placeholder="https://i.ibb.co/…/amrapali.jpg" aria-invalid={Boolean(errors.image)} className={cn(fieldInputClass, "pl-10")} {...register("image")} />
            </div>
          </div>
        </FormField>
        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <label htmlFor="crop-active" className="flex cursor-pointer items-center gap-3 text-ink">
              <Switch id="crop-active" checked={field.value} onCheckedChange={field.onChange} />
              {t("Active, operators can list it")}
            </label>
          )}
        />
      </fieldset>

      <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2">
        <Button type="button" variant="outline-brand" size="lg" onClick={onDone} disabled={busy}>
          {t("Cancel")}
        </Button>
        <Button type="submit" size="lg" disabled={busy} aria-busy={busy}>
          {busy ? t("Saving…") : crop ? t("Save crop") : t("Add crop")}
        </Button>
      </DialogFooter>
    </form>
  );
}
