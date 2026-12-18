import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { DashboardSkeleton } from "@/features/dashboard/components/DashboardSkeleton";
import { RoleGate } from "@/features/dashboard/components/RoleGate";

export const metadata: Metadata = { title: "Dashboard" };

/** Static shell renders instantly; the session check streams in behind the skeleton. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <Suspense fallback={<DashboardSkeleton />}>
          <RoleGate>{children}</RoleGate>
        </Suspense>
      </main>
    </>
  );
}
