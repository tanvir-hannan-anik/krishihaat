"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { usePersistentFlag } from "@/hooks/usePersistentFlag";

type ShellState = {
  /** Mobile / tablet sidebar sheet. */
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  /** True inside the mobile sheet (always shows labels). */
  inSheet: boolean;
};

const ShellContext = createContext<ShellState | null>(null);

export function ShellProvider({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const value = useMemo(() => ({ mobileOpen, setMobileOpen, inSheet: false }), [mobileOpen]);
  return <ShellContext value={value}>{children}</ShellContext>;
}

/** Re-provides the shell state for the mobile sheet: never collapsed there. */
export function SheetShellScope({ children }: { children: ReactNode }) {
  const parent = useShell();
  return <ShellContext value={{ ...parent, inSheet: true }}>{children}</ShellContext>;
}

export function useShell() {
  const ctx = use(ShellContext);
  if (!ctx) throw new Error("useShell must be used inside <ShellProvider>");
  return ctx;
}

/**
 * Desktop "sidebar collapsed" flag (localStorage). Deliberately NOT in context: the sidebar and
 * top bar stream in after the shell hydrates, and each must hydrate against the server value
 * (expanded) before applying the stored one, or React reports a hydration mismatch. Every caller
 * reads the store itself; all callers stay in sync through the store's listeners.
 */
export function useSidebarCollapsed() {
  const { inSheet } = useShell();
  const [collapsed, setCollapsed] = usePersistentFlag("kh.sidebar.collapsed");
  return [inSheet ? false : collapsed, setCollapsed] as const;
}
