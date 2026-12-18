import { Suspense } from "react";
import { DashboardSkeleton } from "@/features/dashboard/components/DashboardSkeleton";
import { RoleHomeRedirect } from "@/features/dashboard/components/RoleGate";

export default function DashboardIndex() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <RoleHomeRedirect />
    </Suspense>
  );
}
