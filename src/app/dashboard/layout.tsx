import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { SessionSidebar, SessionTopbar, SidebarSkeleton, TopbarSkeleton } from "@/components/layout/dashboard/SessionParts";
import { ShellProvider } from "@/components/layout/dashboard/ShellProvider";
import { SidebarContainer } from "@/components/layout/dashboard/SidebarContainer";
import { DashboardSkeleton } from "@/features/dashboard/components/DashboardSkeleton";
import { RoleGate } from "@/features/dashboard/components/RoleGate";
import { MoynaLauncher } from "@/features/moyna/components/MoynaLauncher";

export const metadata: Metadata = { title: "Dashboard" };

/**
 * Dashboard layout (L4, DL1): sidebar + top bar instead of the public navbar/footer.
 * The frame is prerendered (static shell); the role menu, the top bar user and the page each
 * stream in behind their own skeleton once the session is read on the server.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ShellProvider>
      <div className="flex min-h-dvh flex-1">
        <SidebarContainer>
          <Suspense fallback={<SidebarSkeleton />}>
            <SessionSidebar />
          </Suspense>
        </SidebarContainer>

        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense fallback={<TopbarSkeleton />}>
            <SessionTopbar />
          </Suspense>
          <main id="main" className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
            <div className="mx-auto w-full max-w-[1400px]">
              <Suspense fallback={<DashboardSkeleton />}>
                <RoleGate>{children}</RoleGate>
              </Suspense>
            </div>
          </main>
        </div>
      </div>
      {/* Buyers can ask Moyna from their dashboard too (hidden for operators and admins). */}
      <Suspense fallback={null}>
        <MoynaLauncher />
      </Suspense>
    </ShellProvider>
  );
}
