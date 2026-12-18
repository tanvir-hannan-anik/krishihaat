import { Suspense, type ReactNode } from "react";
import { DashboardSkeleton } from "@/features/dashboard/components/DashboardSkeleton";
import { RoleGate } from "@/features/dashboard/components/RoleGate";

/** Only the "operator" role may open /dashboard/operator; any other role is sent to its own dashboard. */
export default function OperatorDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <RoleGate role="operator">{children}</RoleGate>
    </Suspense>
  );
}
