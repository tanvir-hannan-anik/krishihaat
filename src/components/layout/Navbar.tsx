"use client";

import { ChevronDown, LayoutDashboard, LogOut, Menu, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { isNavActive, PUBLIC_NAV } from "@/constants/nav";
import { roleHome } from "@/constants/routes";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { LanguageSwitch } from "@/i18n/LanguageSwitch";
import { useT } from "@/i18n/t";
import { cn } from "@/lib/utils";

/** `/login?redirect=<here>` so the user comes back to the page they were on (A7). */
function useLoginHref() {
  const pathname = usePathname();
  return pathname && pathname !== "/" && !pathname.startsWith("/login") && !pathname.startsWith("/register")
    ? `/login?redirect=${encodeURIComponent(pathname)}`
    : "/login";
}

/**
 * Public navbar (L1, L2), kit "Navigation": sticky, logo, four links with a turmeric underline
 * on the active route. Logged out: Sell your harvest · Login · Create account. Logged in: avatar
 * menu (name, role badge, Dashboard, Profile, Log out). Mobile: full-screen menu (kit M2).
 */
export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { user, role, isPending } = useCurrentUser();
  const { logout, pending: loggingOut } = useLogout();
  const loginHref = useLoginHref();
  const { t } = useT();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 sm:px-6 lg:h-[72px]" aria-label="Main">
        <Logo />

        <ul className="hidden h-full items-center gap-7 md:flex">
          {PUBLIC_NAV.map((l) => {
            const active = isNavActive(pathname, l);
            return (
              <li key={l.href} className="h-full">
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-full items-center text-[15px] text-ink/85 transition-colors hover:text-paddy-800",
                    "after:absolute after:inset-x-0 after:bottom-4 after:h-[3px] after:rounded-full after:bg-turmeric-500 after:transition-opacity lg:after:bottom-5",
                    active ? "font-semibold text-ink after:opacity-100" : "after:opacity-0",
                  )}
                >
                  {t(l.label)}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          <LanguageSwitch className="hidden sm:inline-flex" />
          {isPending ? (
            <Skeleton className="size-10 rounded-full" aria-label={t("Loading account")} />
          ) : user && role ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-paddy-600 focus-visible:ring-offset-2"
                  aria-label={t("Account menu")}
                >
                  <UserAvatar name={user.name} image={user.image} role={role} />
                  <ChevronDown className="hidden size-4 text-muted-foreground sm:block" aria-hidden />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="space-y-1.5 py-2">
                  <p className="truncate font-semibold text-ink">{user.name}</p>
                  <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
                  <StatusBadge status={`role_${role}`} className="h-6 text-xs" />
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={roleHome(role)}>
                    <LayoutDashboard /> {t("Dashboard")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile">
                    <UserRound /> {t("My profile")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" disabled={loggingOut} onSelect={() => void logout()}>
                  <LogOut /> {loggingOut ? t("Logging out…") : t("Log out")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-6 md:flex">
              <Link href="/register?as=operator" className="text-[15px] text-ink/85 hover:text-paddy-800">
                {t("Sell your harvest")}
              </Link>
              <Link href={loginHref} className="text-[15px] font-semibold text-ink hover:text-paddy-800">
                {t("Login")}
              </Link>
              <Button asChild size="lg" className="h-11 px-5 font-semibold">
                <Link href="/register">{t("Create account")}</Link>
              </Button>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon-lg"
            className="md:hidden"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={t("Open menu")}
          >
            <Menu className="size-6" />
          </Button>
        </div>
      </nav>

      <MobileMenu open={open} onOpenChange={setOpen} loginHref={loginHref} />
    </header>
  );
}

/** Kit M2: full-screen sheet, big display links, account block, Dashboard + Log out. */
function MobileMenu({ open, onOpenChange, loginHref }: { open: boolean; onOpenChange: (v: boolean) => void; loginHref: string }) {
  const pathname = usePathname();
  const { user, role, isPending } = useCurrentUser();
  const { logout, pending: loggingOut } = useLogout();
  const close = () => onOpenChange(false);
  const { t } = useT();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent id="mobile-nav" side="top" className="h-dvh! gap-0 overflow-y-auto bg-white p-0 md:hidden">
        <SheetTitle className="sr-only">{t("Menu")}</SheetTitle>
        <SheetDescription className="sr-only">Site navigation and account</SheetDescription>
        <div className="flex h-16 items-center justify-between gap-4 border-b border-line px-4 pr-14 sm:px-6 sm:pr-16">
          <Logo />
          <LanguageSwitch />
        </div>
        <ul className="space-y-1 px-6 pt-8">
          {[...PUBLIC_NAV, ...(user ? [] : [{ href: "/register?as=operator", label: "Sell your harvest" }])].map((l) => {
            const active = isNavActive(pathname, l) && l.label !== "Sell your harvest";
            return (
              <li key={l.label}>
                <Link
                  href={l.href}
                  onClick={close}
                  aria-current={active ? "page" : undefined}
                  className="inline-block py-3 font-display text-3xl font-bold tracking-tight text-ink"
                >
                  <span className={cn("border-b-[3px] pb-1", active ? "border-turmeric-500" : "border-transparent")}>{t(l.label)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mx-6 mt-8 border-t border-line pt-6 pb-10">
          {isPending ? (
            <Skeleton className="h-12 w-full" />
          ) : user && role ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <UserAvatar name={user.name} image={user.image} role={role} className="size-12" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{user.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <Button asChild size="xl" className="w-full">
                <Link href={roleHome(role)} onClick={close}>
                  {t("Dashboard")}
                </Link>
              </Button>
              <Button
                variant="outline"
                size="xl"
                className="w-full border-khata-300 text-khata-700 hover:bg-khata-50 hover:text-khata-700"
                disabled={loggingOut}
                onClick={() => {
                  close();
                  void logout();
                }}
              >
                {loggingOut ? t("Logging out…") : t("Log out")}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Button asChild size="xl" className="w-full">
                <Link href="/register" onClick={close}>
                  {t("Create account")}
                </Link>
              </Button>
              <Button asChild variant="outline-brand" size="xl" className="w-full">
                <Link href={loginHref} onClick={close}>
                  {t("Login")}
                </Link>
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
