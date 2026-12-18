"use client";

import { useMe } from "@/features/user/api";

/**
 * Verification read fresh from GET /users/me (ADR-C08: an admin may have changed it since login).
 * UI only: every write is checked again by the server (requireVerifiedOperator → 403).
 */
export function useOperatorAccess() {
  const me = useMe();
  return { me: me.data, isVerified: Boolean(me.data?.isVerified), isPending: me.isPending, isError: me.isError, error: me.error, refetch: me.refetch };
}
