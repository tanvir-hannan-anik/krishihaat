"use client";

import { LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { asRole, ROLE_LABEL, roleHome } from "@/constants/routes";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ask-moyna", label: "Ask Moyna" },
  { href: "/about", label: "About" },
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { data: session, isPending } = useSession();
  const { logout, pending: loggingOut } = useLogout();
  const user = session?.user;
  const role = asRole(user?.role);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const loginHref = pathname && pathname !== "/" && !pathname.startsWith("/login") && !pathname.startsWith("/register")
    ? `/login?redirect=${encodeURIComponent(pathname)}`
    : "/login";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6" aria-label="Main">
        <Logo />

        <ul className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 font-medium text-ink/80 transition-colors hover:bg-paddy-50 hover:text-paddy-800",
                  isActive(l.href) && "bg-paddy-50 text-paddy-800",
                )}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {isPending ? (
            <Skeleton className="size-9 rounded-full" aria-label="Loading account" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="rounded-full ring-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-paddy-600" aria-label="Account menu">
                  <Avatar className="size-9">
                    {user.image && <AvatarImage src={user.image} alt="" referrerPolicy="no-referrer" />}
                    <AvatarFallback className="bg-paddy-800 font-semibold text-white">{initials(user.name)}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="space-y-1">
                  <p className="truncate font-semibold text-ink">{user.name}</p>
                  <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
                  <Badge variant="secondary" className="bg-paddy-50 text-paddy-800">{ROLE_LABEL[role]}</Badge>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={roleHome(role)}>
                    <LayoutDashboard /> Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile">
                    <UserRound /> My profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" disabled={loggingOut} onSelect={() => void logout()}>
                  <LogOut /> {loggingOut ? "Logging out…" : "Log out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="ghost">
                <Link href={loginHref}>Log in</Link>
              </Button>
              <Button asChild variant="reserve">
                <Link href="/register">Join KrishiHaat</Link>
              </Button>
            </div>
          )}

          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </nav>

      {open && (
        <div id="mobile-nav" className="border-t border-line bg-white md:hidden">
          <ul className="mx-auto max-w-7xl space-y-1 px-4 py-3">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={cn("block rounded-md px-3 py-2.5 font-medium text-ink", isActive(l.href) && "bg-paddy-50 text-paddy-800")}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            {!isPending && !user && (
              <li className="flex gap-2 pt-2">
                <Button asChild variant="outline-brand" className="flex-1" onClick={() => setOpen(false)}>
                  <Link href={loginHref}>Log in</Link>
                </Button>
                <Button asChild variant="reserve" className="flex-1" onClick={() => setOpen(false)}>
                  <Link href="/register">Join</Link>
                </Button>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
