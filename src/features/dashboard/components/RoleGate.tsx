import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { asRole, roleHome } from "@/constants/routes";
import { getServerSession } from "@/lib/session.server";
import type { Role } from "@/types/auth";

/**
 * Server-side session + role check for dashboard routes (render inside <Suspense>).
 * - No valid session      → /login?redirect=<current path>
 * - Wrong role (if given) → the user's own dashboard
 * The role comes from the live session (database), not from anything the browser sends.
 */
export async function RoleGate({ role, children }: { role?: Role; children: ReactNode }) {
  const session = await getServerSession();
  if (!session) {
    const path = (await headers()).get("x-pathname") ?? "/dashboard";
    redirect(`/login?redirect=${encodeURIComponent(path)}`);
  }
  const userRole = asRole(session.user.role);
  if (role && userRole !== role) redirect(roleHome(userRole));
  return <>{children}</>;
}

/** /dashboard itself: forwards to the role's home. */
export async function RoleHomeRedirect(): Promise<ReactNode> {
  const session = await getServerSession();
  if (!session) redirect("/login?redirect=%2Fdashboard");
  redirect(roleHome(session.user.role));
}
