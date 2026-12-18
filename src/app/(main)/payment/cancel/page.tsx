import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResult, ResultSkeleton } from "@/features/payments/components/PaymentResult";

export const metadata: Metadata = { title: "Payment cancelled", robots: { index: false } };

/** The payment gateway (Stripe or SSLCommerz) returns here via the server callback (?tranId=…). Logged-in buyers only (proxy.ts). */
export default function Page() {
  return (
    <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
      <Suspense fallback={<ResultSkeleton />}>
        <PaymentResult page="cancel" />
      </Suspense>
    </section>
  );
}
