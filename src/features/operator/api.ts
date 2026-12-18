"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/http";
import type {
  BatchInput,
  BatchOrdersResult,
  BatchStatusResult,
  BatchStatusTarget,
  OperatorStats,
  OwnBatch,
} from "@/types/domain";

export const operatorKeys = {
  all: ["operator"] as const,
  batches: ["operator", "batches"] as const,
  stats: ["operator", "stats"] as const,
  batchOrders: (id: string) => ["operator", "batches", id, "orders"] as const,
};

/** GET /batches/mine: every batch of the caller, any status (no verification needed to read). */
export function useMyBatches() {
  return useQuery({ queryKey: operatorKeys.batches, queryFn: async () => (await apiGet<OwnBatch[]>("/batches/mine")).data });
}

/** GET /operator/stats: server aggregations. Verified operators only (else 403), so callers gate `enabled`. */
export function useOperatorStats(enabled: boolean) {
  return useQuery({
    queryKey: operatorKeys.stats,
    queryFn: async () => (await apiGet<OperatorStats>("/operator/stats")).data,
    enabled,
  });
}

/** GET /batches/:id/orders: buyers who paid for one of the caller's batches. */
export function useBatchOrders(id: string) {
  return useQuery({
    queryKey: operatorKeys.batchOrders(id),
    queryFn: async () => (await apiGet<BatchOrdersResult>(`/batches/${encodeURIComponent(id)}/orders`)).data,
  });
}

/** Any write changes the batch list, the stats and (for status) the buyer lists. */
function useInvalidateOperator() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: operatorKeys.all });
}

export function useCreateBatch() {
  const invalidate = useInvalidateOperator();
  return useMutation({
    mutationFn: async (body: BatchInput) => (await apiPost<OwnBatch, BatchInput>("/batches", body)).data,
    onSuccess: () => void invalidate(),
  });
}

export function useUpdateBatch(id: string) {
  const invalidate = useInvalidateOperator();
  return useMutation({
    mutationFn: async (body: Partial<Omit<BatchInput, "cropId">>) =>
      (await apiPatch<OwnBatch, Partial<Omit<BatchInput, "cropId">>>(`/batches/${encodeURIComponent(id)}`, body)).data,
    onSuccess: () => void invalidate(),
  });
}

export function useDeleteBatch() {
  const invalidate = useInvalidateOperator();
  return useMutation({
    mutationFn: async (id: string) => (await apiDelete(`/batches/${encodeURIComponent(id)}`)).data,
    onSuccess: () => void invalidate(),
  });
}

export function useSetBatchStatus() {
  const invalidate = useInvalidateOperator();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: BatchStatusTarget }) =>
      (await apiPatch<BatchStatusResult, { status: BatchStatusTarget }>(`/batches/${encodeURIComponent(id)}/status`, { status })).data,
    onSuccess: () => void invalidate(),
  });
}
