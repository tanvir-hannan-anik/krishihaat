import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Skeleton } from "@/components/ui/skeleton";
import { PUBLIC_NAV } from "@/constants/nav";

/**
 * Prerendered stand-in for <Navbar> on routes whose path is only known at request time
 * (/batches/[id]): same size and links, no active state or account yet, so nothing shifts.
 */
export function NavbarFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95">
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 sm:px-6 lg:h-[72px]" aria-label="Main">
        <Logo />
        <ul className="hidden h-full items-center gap-7 md:flex">
          {PUBLIC_NAV.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-[15px] text-ink/85">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <Skeleton className="ml-auto size-10 rounded-full" aria-hidden />
      </nav>
    </header>
  );
}
