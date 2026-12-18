import { Suspense, type ReactNode } from "react";
import { DashboardSkeleton } from "@/features/dashboard/components/DashboardSkeleton";
import { RoleGate } from "@/features/dashboard/components/RoleGate";

/** Only the "user" role may open /dashboard/user; any other role is sent to its own dashboard. */
export default function UserDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <RoleGate role="user">{children}</RoleGate>
    </Suspense>
  );
}
