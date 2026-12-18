import { Moyna } from "@/components/shared/Moyna";

/** Kit 30b: shown to operators an admin has not verified yet. The server enforces the same rule (403). */
export function VerificationBanner({ phone }: { phone?: string | null }) {
  return (
    <section role="status" className="flex flex-col gap-4 rounded-lg border border-turmeric-300 bg-turmeric-50 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
      <Moyna pose="think" size={88} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-2xl font-bold text-ink">We&apos;re checking your farm group</h2>
        <p className="mt-1 text-ink/80">
          You can create and manage batches after an admin verifies you. This usually takes a day.
          {phone ? ` We may call ${phone} to confirm your details.` : ""}
        </p>
      </div>
      <p className="shrink-0 text-sm font-semibold text-turmeric-700">Awaiting verification</p>
    </section>
  );
}
