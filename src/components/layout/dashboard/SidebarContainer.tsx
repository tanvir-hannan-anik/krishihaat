"use client";

import type { ReactNode } from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { SheetShellScope, useShell, useSidebarCollapsed } from "./ShellProvider";

/**
 * Sidebar frame. Desktop (lg+): sticky full-height column with the kit's red double "khata"
 * margin rule on its right edge; 260px, or 76px when collapsed. Below lg: the same content in a
 * left sheet opened from the top bar. Rendered in the static shell, so it never shifts on load.
 */
export function SidebarContainer({ children }: { children: ReactNode }) {
  const { mobileOpen, setMobileOpen } = useShell();
  const [collapsed] = useSidebarCollapsed();
  return (
    <>
      <aside
        aria-label="Dashboard"
        className={cn(
          "sticky top-0 z-30 hidden h-dvh shrink-0 flex-col border-r border-khata-300 bg-white transition-[width] duration-200 lg:flex",
          "after:pointer-events-none after:absolute after:inset-y-0 after:right-[3px] after:w-px after:bg-khata-300",
          collapsed ? "w-[76px]" : "w-[260px]",
        )}
      >
        {children}
      </aside>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[280px] gap-0 border-r-khata-300 p-0 lg:hidden">
          <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
          <SheetDescription className="sr-only">Pages in your dashboard</SheetDescription>
          <SheetShellScope>{children}</SheetShellScope>
        </SheetContent>
      </Sheet>
    </>
  );
}
