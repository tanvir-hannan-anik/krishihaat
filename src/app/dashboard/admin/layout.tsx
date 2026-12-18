import { Suspense, type ReactNode } from "react";
import { DashboardSkeleton } from "@/features/dashboard/components/DashboardSkeleton";
import { RoleGate } from "@/features/dashboard/components/RoleGate";

/** Only the "admin" role may open /dashboard/admin; any other role is sent to its own dashboard. */
export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <RoleGate role="admin">{children}</RoleGate>
    </Suspense>
  );
}
