"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Home, Lock, Minus, Phone, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DISTRICTS, DISTRICTS_BY_DIVISION } from "@/constants/districts";
import { FormField, fieldInputClass } from "@/features/auth/components/FormField";
import { BD_PHONE_REGEX } from "@/features/auth/schemas";
import { useCreateOrder } from "@/features/orders/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { ApiError } from "@/lib/api/errors";
import { formatBDT } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types/auth";
import { GATEWAY_LABEL, type Batch } from "@/types/domain";
import { useT } from "@/i18n/t";

/**
 * "Reserve your kilos" (P6, P7, P8), every case from kit 03b:
 *   batch not open → Not taking orders · sold out → Sold out · harvest day reached → Pre-orders closed
 *   logged out → Log in to reserve (returns here) · operator / admin → disabled, buyers only
 *   buyer → order form with a live, display-only summary → POST /orders → the gateway page the server opened.
 * The server re-checks every rule and computes the real total.
 */
export function ReservePanel({ batch }: { batch: Batch }) {
  const { user, role, isPending } = useCurrentUser();
  const { t, n, date } = useT();
  const sample = batch.minOrderKg * batch.pricePerKg + batch.deliveryCharge;

  let body: React.ReactNode;
  if (batch.status !== "open") {
    body = <Blocked label={t("Not taking orders")} note={t("This batch has left the farm or was cancelled.")} />;
  } else if (batch.isSoldOut) {
    body = <Blocked label={t("Sold out")} note={t("Every kilo of this batch is reserved.")} />;
  } else if (!batch.isOrderable) {
    body = <Blocked label={t("Pre-orders closed")} note={t("Orders closed on harvest day, {date}.", { date: date(batch.harvestDate) })} />;
  } else if (isPending) {
    body = (
      <div className="space-y-3" aria-busy="true" aria-label={t("Checking your account")}>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  } else if (!user) {
    body = (
      <div>
        <Button asChild size="xl" className="w-full">
          <Link href={`/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`}>
            <Lock /> {t("Log in to reserve")}
          </Link>
        </Button>
        <p className="mt-3 text-sm text-muted-foreground">{t("You'll come straight back here after logging in.")}</p>
      </div>
    );
  } else if (role !== "user") {
    body = <Blocked label={t("Pay {amount} and reserve", { amount: n(formatBDT(sample)) })} note={t("Only buyer accounts can place orders.")} />;
  } else {
    body = <OrderForm batch={batch} user={user} />;
  }

  return (
    <section id="reserve" aria-labelledby="reserve-title" className="khata scroll-mt-24 pr-5 pt-5 pb-6 shadow-lift sm:pr-6">
      <h2 id="reserve-title" className="text-2xl text-ink">
        {t("Reserve your kilos")}
      </h2>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className="font-display text-4xl font-bold tracking-tight text-ink">{n(formatBDT(batch.pricePerKg))}</span>
        <span className="text-muted-foreground">{t("per kg")}</span>
      </p>
      <div className="mt-5">{body}</div>
    </section>
  );
}

function Blocked({ label, note }: { label: string; note: string }) {
  return (
    <div>
      <button type="button" disabled className="h-12 w-full rounded-lg bg-sunk text-base font-semibold text-muted-foreground/70">
        {label}
      </button>
      <p className="mt-3 text-sm text-muted-foreground">{note}</p>
    </div>
  );
}

function OrderForm({ batch, user }: { batch: Batch; user: SessionUser }) {
  const router = useRouter();
  const createOrder = useCreateOrder();
  const { t, n, place } = useT();
  const [redirecting, setRedirecting] = useState(false);
  const [gatewayName, setGatewayName] = useState("the payment page");
  const min = batch.minOrderKg;
  const max = batch.availableKg;

  const schema = useMemo(
    () =>
      z.object({
        quantityKg: z
          .number({ error: "Enter how many kilos you want." })
          .int("Whole kilos only.")
          .min(min, `The minimum order is ${min} kg.`)
          .max(max, `Only ${max} kg are left.`),
        buyerPhone: z
          .string()
          .trim()
          .transform((v) => v.replace(/[\s-]/g, ""))
          .pipe(z.string().regex(BD_PHONE_REGEX, "Enter a Bangladeshi mobile number, e.g. 01712345678.")),
        deliveryDistrict: z.enum(DISTRICTS as [string, ...string[]], { error: "Choose the delivery district." }),
        deliveryAddress: z.string().trim().min(5, "Enter the full delivery address.").max(300, "Keep the address under 300 characters."),
      }),
    [min, max],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<z.input<typeof schema>, unknown, Values>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      quantityKg: min,
      buyerPhone: user.phone ?? "",
      deliveryDistrict: user.district ?? "",
      deliveryAddress: user.address ?? "",
    },
  });

  const qty = useWatch({ control, name: "quantityKg" });
  const validQty = Number.isInteger(qty) && qty >= min && qty <= max ? qty : null;
  const subtotal = (validQty ?? 0) * batch.pricePerKg;
  const total = validQty ? subtotal + batch.deliveryCharge : null;
  const busy = createOrder.isPending || redirecting;

  const step = (delta: number) => {
    const base = Number.isFinite(qty) ? qty : min;
    setValue("quantityKg", Math.min(max, Math.max(min, Math.round(base) + delta)), { shouldValidate: true });
  };

  const onSubmit = (v: Values) =>
    createOrder.mutate(
      { batchId: batch._id, quantityKg: v.quantityKg, buyerPhone: v.buyerPhone, deliveryDistrict: v.deliveryDistrict, deliveryAddress: v.deliveryAddress },
      {
        onSuccess: (res) => {
          setRedirecting(true);
          setGatewayName(GATEWAY_LABEL[res.gateway ?? "sslcommerz"]);
          toast.success(`Order created. Taking you to ${GATEWAY_LABEL[res.gateway ?? "sslcommerz"]} to pay…`);
          window.location.assign(res.gatewayUrl);
        },
        onError: (err) => {
          if (err instanceof ApiError) {
            if (err.status === 401) {
              toast.error("Your session ended. Please log in again.");
              router.push(`/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`);
              return;
            }
            const known = ["quantityKg", "buyerPhone", "deliveryDistrict", "deliveryAddress"] as const;
            err.fieldErrors.forEach((fe) => {
              const field = known.find((k) => fe.path === k || fe.path.endsWith(`.${k}`));
              if (field) setError(field, { message: fe.message });
            });
            // Stock or state changed since the page loaded: show the fresh numbers.
            if (err.code === "INSUFFICIENT_STOCK" || err.code === "BATCH_NOT_ORDERABLE") router.refresh();
          }
          toast.error(err.message || "Couldn't create the order. Please try again.");
        },
      },
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FormField id="quantityKg" label={t("Quantity")} error={errors.quantityKg?.message} hint={<Hint>{t("Minimum {min} kg. {max} kg left.", { min, max })}</Hint>}>
        <div className="flex h-14 items-center gap-2 rounded-lg border-2 border-paddy-800 bg-white px-2">
          <Button type="button" variant="secondary" size="icon-lg" onClick={() => step(-1)} disabled={busy || (validQty ?? min) <= min} aria-label={t("One kilo less")}>
            <Minus />
          </Button>
          <div className="flex flex-1 items-baseline justify-center gap-1">
            <input
              id="quantityKg"
              type="number"
              inputMode="numeric"
              min={min}
              max={max}
              step={1}
              disabled={busy}
              aria-invalid={Boolean(errors.quantityKg)}
              aria-describedby={errors.quantityKg ? "quantityKg-error" : undefined}
              className="w-20 bg-transparent text-right font-display text-2xl font-bold text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              {...register("quantityKg", { valueAsNumber: true })}
            />
            <span className="font-display text-2xl font-bold text-ink">{t("kg")}</span>
          </div>
          <Button type="button" size="icon-lg" onClick={() => step(1)} disabled={busy || (validQty ?? 0) >= max} aria-label={t("One kilo more")}>
            <Plus />
          </Button>
        </div>
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <ReadOnly id="buyerName" label={t("Name")} value={user.name} />
        <ReadOnly id="buyerEmail" label={t("Email")} value={user.email} />
      </div>

      <FormField id="buyerPhone" label={t("Phone")} error={errors.buyerPhone?.message}>
        <div className="relative">
          <Phone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input id="buyerPhone" type="tel" autoComplete="tel" disabled={busy} aria-invalid={Boolean(errors.buyerPhone)} className={cn(fieldInputClass, "pl-10")} {...register("buyerPhone")} />
        </div>
      </FormField>

      <FormField id="deliveryDistrict" label={t("Delivery district")} error={errors.deliveryDistrict?.message}>
        <Controller
          control={control}
          name="deliveryDistrict"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange} disabled={busy}>
              <SelectTrigger id="deliveryDistrict" onBlur={field.onBlur} aria-invalid={Boolean(errors.deliveryDistrict)} className={cn(fieldInputClass, "h-12! w-full")}>
                <SelectValue placeholder={t("Choose a district")} />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-72">
                {Object.entries(DISTRICTS_BY_DIVISION).map(([division, districts]) => (
                  <SelectGroup key={division}>
                    <SelectLabel>{t("{d} division", { d: division })}</SelectLabel>
                    {districts.map((d) => (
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

      <FormField id="deliveryAddress" label={t("Deliver to")} error={errors.deliveryAddress?.message}>
        <div className="relative">
          <Home className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            id="deliveryAddress"
            autoComplete="street-address"
            placeholder={t("House, road, area")}
            disabled={busy}
            aria-invalid={Boolean(errors.deliveryAddress)}
            className={cn(fieldInputClass, "pl-10")}
            {...register("deliveryAddress")}
          />
        </div>
      </FormField>

      <dl className="space-y-2 pt-1 text-sm" aria-live="polite">
        <div className="flex justify-between text-muted-foreground">
          <dt>
            {n(`${validQty ?? "–"} kg × ${formatBDT(batch.pricePerKg)}`)}
          </dt>
          <dd>{validQty ? n(formatBDT(subtotal)) : "–"}</dd>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <dt>{t("Delivery charge")}</dt>
          <dd>{n(formatBDT(batch.deliveryCharge))}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t-2 border-ink/70 pt-3">
          <dt className="font-semibold text-ink">{t("Total")}</dt>
          <dd className="font-display text-3xl font-bold tracking-tight text-ink">{total !== null ? n(formatBDT(total)) : "–"}</dd>
        </div>
      </dl>

      <Button type="submit" variant="reserve" size="xl" className="w-full" disabled={busy} aria-busy={busy}>
        {redirecting
          ? t("Opening {name}…", { name: gatewayName })
          : createOrder.isPending
            ? t("Creating your order…")
            : total !== null
              ? t("Pay {amount} and reserve", { amount: n(formatBDT(total)) })
              : t("Pay and reserve")}
      </Button>
      <p className="text-sm text-muted-foreground">
        {t("You'll pay on a secure payment page. The final amount is set by KrishiHaat, not your browser, before you pay.")}
      </p>
    </form>
  );
}

function ReadOnly({ id, label, value }: { id: string; label: string; value: string }) {
  return (
    <FormField id={id} label={label}>
      <div className="relative">
        <Input id={id} value={value} readOnly aria-readonly className={cn(fieldInputClass, "truncate bg-sunk pr-9 text-ink/80")} />
        <Lock className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-label="From your account / আপনার অ্যাকাউন্ট থেকে" />
      </div>
    </FormField>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}
