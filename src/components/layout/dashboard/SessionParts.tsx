import { Skeleton } from "@/components/ui/skeleton";
import { asRole } from "@/constants/routes";
import { getServerSession } from "@/lib/session.server";
import { SidebarNav } from "./SidebarNav";
import { Topbar } from "./Topbar";

/*
 * Server pieces of the dashboard shell. They read the session (React cache: one lookup per
 * request, shared with RoleGate), so each renders inside its own <Suspense> and streams in
 * after the prerendered frame. With no session they render nothing; RoleGate redirects.
 */

export async function SessionSidebar() {
  const session = await getServerSession();
  if (!session) return null;
  return <SidebarNav role={asRole(session.user.role)} isVerified={Boolean(session.user.isVerified)} />;
}

export async function SessionTopbar() {
  const session = await getServerSession();
  if (!session) return <TopbarSkeleton />;
  return <Topbar initialUser={session.user} />;
}

export function SidebarSkeleton() {
  return (
    <div className="flex h-full flex-col px-3" aria-hidden>
      <Skeleton className="mx-3 mt-6 h-8 w-36" />
      <div className="mt-10 space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}

export function TopbarSkeleton() {
  return (
    <div className="flex h-16 shrink-0 items-center justify-end gap-3 border-b border-line px-4 sm:px-6 lg:px-10" aria-hidden>
      <Skeleton className="h-9 w-20" />
      <Skeleton className="size-9 rounded-full" />
    </div>
  );
}
