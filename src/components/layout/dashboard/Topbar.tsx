"use client";

import { House, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { asRole } from "@/constants/routes";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { SessionUser } from "@/types/auth";
import { useShell, useSidebarCollapsed } from "./ShellProvider";
import { LanguageSwitch } from "@/i18n/LanguageSwitch";
import { useT } from "@/i18n/t";

/**
 * Dashboard top bar (DL1): menu / collapse toggles, a Home link, and the signed-in user's
 * photo, name and role badge (links to the profile). Starts from the server session and then
 * follows the live client session, so a profile edit shows here without logging out (R1).
 */
export function Topbar({ initialUser }: { initialUser: SessionUser }) {
  const { setMobileOpen } = useShell();
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  const { user: liveUser } = useCurrentUser();
  const user = liveUser ?? initialUser;
  const role = asRole(user.role);
  const { t } = useT();

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-page/90 px-4 backdrop-blur sm:px-6 lg:px-10">
      <Button variant="ghost" size="icon-lg" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label={t("Open dashboard menu")}>
        <Menu className="size-5" />
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        className="hidden lg:inline-flex"
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? t("Expand sidebar") : t("Collapse sidebar")}
        aria-pressed={collapsed}
      >
        {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
      </Button>
      <Logo className="lg:hidden" />

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <LanguageSwitch />
        <Button asChild variant="ghost" className="hidden h-10 gap-2 px-3 text-[15px] sm:inline-flex">
          <Link href="/">
            <House className="size-5" strokeWidth={1.75} />
            <span className="hidden sm:inline">{t("Home")}</span>
          </Link>
        </Button>
        <Link
          href="/dashboard/profile"
          className="flex items-center gap-3 rounded-lg py-1 pr-1 pl-1 outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-paddy-600 sm:pr-3"
          aria-label={t("{name}, {role}. Open profile", { name: user.name, role: t(role) })}
        >
          <UserAvatar name={user.name} image={user.image} role={role} className="size-9" />
          <span className="hidden min-w-0 flex-col leading-tight sm:flex">
            <span className="max-w-40 truncate text-sm font-semibold text-ink">{user.name}</span>
            <StatusBadge status={`role_${role}`} className="mt-0.5 h-5 px-1.5 text-[11px]" />
          </span>
        </Link>
      </div>
    </header>
  );
}
