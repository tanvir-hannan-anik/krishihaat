"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api/http";
import type { CreateOrderResult, Order } from "@/types/domain";

export const orderKeys = {
  all: ["orders"] as const,
  my: ["orders", "my"] as const,
  byTran: (tranId: string) => ["orders", "by-tran", tranId] as const,
};

/**
 * GET /orders/my: the buyer's complete order list (the API does not paginate it), newest first.
 * Overview figures and filter counts are derived from this full list, so they are exact.
 */
export function useMyOrders() {
  return useQuery({ queryKey: orderKeys.my, queryFn: async () => (await apiGet<Order[]>("/orders/my")).data });
}

/** Only these fields may be sent: the server computes price, total, buyer identity and status. */
export type CreateOrderBody = {
  batchId: string;
  quantityKg: number;
  deliveryAddress: string;
  buyerPhone?: string;
  deliveryDistrict?: string;
};

/** POST /orders → pending order + the gateway URL (Stripe Checkout or SSLCommerz, the server decides) (P8). */
export function useCreateOrder() {
  return useMutation({
    mutationFn: async (body: CreateOrderBody) => (await apiPost<CreateOrderResult, CreateOrderBody>("/orders", body)).data,
  });
}

/** GET /orders/by-tran/:tranId (own order only), for the /payment/* pages. */
export function useOrderByTran(tranId: string | null) {
  return useQuery({
    queryKey: orderKeys.byTran(tranId ?? ""),
    queryFn: async () => (await apiGet<Order>(`/orders/by-tran/${encodeURIComponent(tranId!)}`)).data,
    enabled: Boolean(tranId),
  });
}

/** Re-checks an unpaid order with its payment gateway (missed or unverifiable callback). */
export function useVerifyPayment(tranId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () =>
      (await apiPost<{ outcome: string; order: Order }>(`/orders/by-tran/${encodeURIComponent(tranId)}/verify-payment`)).data,
    onSuccess: (data) => {
      qc.setQueryData(orderKeys.byTran(tranId), data.order);
      void qc.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}
