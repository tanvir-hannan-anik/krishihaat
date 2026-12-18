"use client";

import { asRole } from "@/constants/routes";
import { useSession } from "@/lib/auth-client";
import type { Role, SessionUser } from "@/types/auth";

export type CurrentUser = {
  user: SessionUser | null;
  role: Role | null;
  isLoggedIn: boolean;
  isPending: boolean;
  isVerified: boolean;
};

/**
 * The signed-in user for UI decisions (navbar, buttons, menus). Reactive: BetterAuth refreshes it
 * after sign-in, sign-out and updateUser, so the navbar and top bar update without a reload.
 * UI only. The server re-checks every permission.
 */
export function useCurrentUser(): CurrentUser {
  const { data, isPending } = useSession();
  const user = (data?.user as SessionUser | undefined) ?? null;
  return {
    user,
    role: user ? asRole(user.role) : null,
    isLoggedIn: Boolean(user),
    isPending,
    isVerified: Boolean(user?.isVerified),
  };
}
