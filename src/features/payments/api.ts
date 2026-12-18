"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api/http";
import type { Payment } from "@/types/domain";

export const paymentKeys = { my: ["payments", "my"] as const };

/** GET /payments/my: the caller's VALID / FAILED / CANCELLED records. */
export function useMyPayments(enabled = true) {
  return useQuery({
    queryKey: paymentKeys.my,
    queryFn: async () => (await apiGet<Payment[]>("/payments/my")).data,
    enabled,
  });
}
