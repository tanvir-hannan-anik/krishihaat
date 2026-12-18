"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { clearAccessToken } from "@/lib/api/token";
import { authClient } from "@/lib/auth-client";

/** Ends the BetterAuth session, drops the cached API token and all cached queries, then goes home. */
export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);

  const logout = async () => {
    setPending(true);
    const { error } = await authClient.signOut();
    clearAccessToken();
    queryClient.clear();
    setPending(false);
    if (error) {
      toast.error("Couldn't log out. Please try again.");
      return;
    }
    toast.success("You're logged out.");
    router.replace("/");
    router.refresh();
  };

  return { logout, pending };
}
