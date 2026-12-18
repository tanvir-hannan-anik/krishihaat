"use client";

import { Clock, House, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";
import { Logo } from "@/components/brand/Logo";
import { Moyna } from "@/components/shared/Moyna";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DASHBOARD_NAV, isNavActive } from "@/constants/nav";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/auth";
import { useShell, useSidebarCollapsed } from "./ShellProvider";
import { useT } from "@/i18n/t";

/**
 * Role-based sidebar menu (DL1), kit dashboard sidebar: logo, menu with a soft-green active
 * item and left bar, "Ask Moyna" card (buyers and operators), then Back to the website + Log out.
 * `role` comes from the server session; the live client session keeps `isVerified` fresh.
 */
export function SidebarNav({ role, isVerified: initialVerified }: { role: Role; isVerified: boolean }) {
  const pathname = usePathname();
  const { inSheet, setMobileOpen } = useShell();
  const [collapsed] = useSidebarCollapsed();
  const { user } = useCurrentUser();
  const { logout, pending } = useLogout();
  const isVerified = user ? Boolean(user.isVerified) : initialVerified;
  const close = () => inSheet && setMobileOpen(false);
  const { t } = useT();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={cn("flex h-20 shrink-0 items-center", collapsed ? "justify-center" : "px-6")}>
        <Logo variant={collapsed ? "mark" : "color"} />
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 pt-4" aria-label={t("Dashboard menu")}>
        <ul className="space-y-1.5">
          {DASHBOARD_NAV[role].map((item) => {
            const active = isNavActive(pathname, item);
            const locked = item.needsVerification && !isVerified;
            const link = (
              <Link
                href={item.href}
                onClick={close}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-11 items-center gap-3 rounded-lg text-[15px] text-ink/85 transition-colors hover:bg-paddy-50 hover:text-paddy-800",
                  collapsed ? "justify-center px-0" : "px-4",
                  active &&
                    "bg-paddy-50 font-semibold text-paddy-900 before:absolute before:inset-y-2 before:-left-3 before:w-[3px] before:rounded-r before:bg-paddy-800",
                )}
              >
                <item.icon className="size-5 shrink-0" strokeWidth={1.75} aria-hidden />
                {collapsed ? <span className="sr-only">{t(item.label)}</span> : <span className="truncate">{t(item.label)}</span>}
                {locked && !collapsed && (
                  <Clock className="ml-auto size-4 text-turmeric-700" aria-label={t("Available after verification")} />
                )}
              </Link>
            );
            return (
              <li key={item.href}>
                {collapsed ? (
                  <Tooltip>
                    <TooltipTrigger asChild>{link}</TooltipTrigger>
                    <TooltipContent side="right">{locked ? t("{label} (after verification)", { label: t(item.label) }) : t(item.label)}</TooltipContent>
                  </Tooltip>
                ) : (
                  link
                )}
              </li>
            );
          })}
        </ul>

        {role !== "admin" && !collapsed && (
          <div className="mt-8 flex gap-2 rounded-lg bg-turmeric-50 p-4">
            <div className="min-w-0">
              <p className="font-semibold text-ink">{t("Ask Moyna")}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t("Find batches or check a harvest date.")}</p>
              <Link href="/ask-moyna" onClick={close} className="mt-4 inline-block text-sm font-semibold text-paddy-800 hover:underline">
                {t("Open chat")}
              </Link>
            </div>
            <Moyna pose="hello" size={64} className="self-start" />
          </div>
        )}
      </nav>

      <div className="shrink-0 space-y-1 border-t border-line px-3 py-4">
        <SidebarAction collapsed={collapsed} label={t("Back to the website")}>
          <Link href="/" onClick={close} className={actionClass(collapsed)}>
            <House className="size-5 shrink-0" strokeWidth={1.75} aria-hidden />
            {collapsed ? <span className="sr-only">{t("Back to the website")}</span> : t("Back to the website")}
          </Link>
        </SidebarAction>
        <SidebarAction collapsed={collapsed} label={t("Log out")}>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              close();
              void logout();
            }}
            className={cn(actionClass(collapsed), "w-full text-khata-700 hover:bg-khata-50 hover:text-khata-700")}
          >
            <LogOut className="size-5 shrink-0" strokeWidth={1.75} aria-hidden />
            {collapsed ? <span className="sr-only">{t("Log out")}</span> : pending ? t("Logging out…") : t("Log out")}
          </button>
        </SidebarAction>
      </div>
    </div>
  );
}

const actionClass = (collapsed: boolean) =>
  cn(
    "flex h-11 items-center gap-3 rounded-lg text-[15px] text-ink/85 transition-colors hover:bg-paddy-50 hover:text-paddy-800 disabled:opacity-60",
    collapsed ? "justify-center" : "px-4",
  );

function SidebarAction({ collapsed, label, children }: { collapsed: boolean; label: string; children: ReactElement }) {
  if (!collapsed) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}
