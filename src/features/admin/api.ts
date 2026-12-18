"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPatch } from "@/lib/api/http";
import type { AdminBatch, AdminPayment, AdminPaymentsMeta, AdminStats, AdminUser } from "@/types/domain";

export const adminKeys = {
  all: ["admin"] as const,
  stats: ["admin", "stats"] as const,
  users: ["admin", "users"] as const,
  batches: ["admin", "batches"] as const,
  payments: ["admin", "payments"] as const,
};

/** GET /admin/stats: every figure and chart series comes from server aggregations. */
export function useAdminStats() {
  return useQuery({ queryKey: adminKeys.stats, queryFn: async () => (await apiGet<AdminStats>("/admin/stats")).data });
}

/** GET /admin/users: every account (the tabs filter this full list, so their counts are exact). */
export function useAdminUsers() {
  return useQuery({ queryKey: adminKeys.users, queryFn: async () => (await apiGet<AdminUser[]>("/admin/users")).data });
}

/** PATCH /admin/users/:id/verify { isVerified } (operators only). */
export function useSetVerification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isVerified }: { id: string; isVerified: boolean }) =>
      (await apiPatch<AdminUser, { isVerified: boolean }>(`/admin/users/${encodeURIComponent(id)}/verify`, { isVerified })).data,
    onSuccess: () => void qc.invalidateQueries({ queryKey: adminKeys.all }),
  });
}

/** GET /admin/batches: read-only, every status. */
export function useAdminBatches() {
  return useQuery({ queryKey: adminKeys.batches, queryFn: async () => (await apiGet<AdminBatch[]>("/admin/batches")).data });
}

/** GET /admin/payments with the server's revenue totals in `meta`. */
export function useAdminPayments() {
  return useQuery({
    queryKey: adminKeys.payments,
    queryFn: async () => {
      const { data, meta } = await apiGet<AdminPayment[], AdminPaymentsMeta>("/admin/payments");
      return { payments: data, meta };
    },
  });
}
