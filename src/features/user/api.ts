"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api/http";
import type { MeProfile } from "@/types/auth";

export const userKeys = { me: ["users", "me"] as const };

/** GET /api/users/me: the live profile from the database (Bearer JWT via lib/api/http). */
export function useMe() {
  return useQuery({ queryKey: userKeys.me, queryFn: async () => (await apiGet<MeProfile>("/users/me")).data });
}
