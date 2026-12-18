"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/http";
import type { AdminCrop, Crop, CropInput } from "@/types/domain";

export const cropKeys = {
  all: ["crops"] as const,
  active: ["crops", "active"] as const,
  admin: ["crops", "admin"] as const,
};

/** GET /crops: active crops only (the operator's crop dropdown). */
export function useActiveCrops() {
  return useQuery({ queryKey: cropKeys.active, queryFn: async () => (await apiGet<Crop[]>("/crops")).data });
}

/** GET /admin/crops: every crop, active or not, with batchCount. */
export function useAdminCrops() {
  return useQuery({ queryKey: cropKeys.admin, queryFn: async () => (await apiGet<AdminCrop[]>("/admin/crops")).data });
}

function useInvalidateCrops() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: cropKeys.all });
}

export function useCreateCrop() {
  const invalidate = useInvalidateCrops();
  return useMutation({
    mutationFn: async (body: CropInput) => (await apiPost<Crop, CropInput>("/crops", body)).data,
    onSuccess: () => void invalidate(),
  });
}

export function useUpdateCrop() {
  const invalidate = useInvalidateCrops();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: Partial<CropInput> }) =>
      (await apiPatch<Crop, Partial<CropInput>>(`/crops/${encodeURIComponent(id)}`, body)).data,
    onSuccess: () => void invalidate(),
  });
}

export function useDeleteCrop() {
  const invalidate = useInvalidateCrops();
  return useMutation({
    mutationFn: async (id: string) => (await apiDelete(`/crops/${encodeURIComponent(id)}`)).data,
    onSuccess: () => void invalidate(),
  });
}
