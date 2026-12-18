"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Pages that fill the screen like an app (the input sits at the bottom), so the site footer is left out. */
const NO_FOOTER = [/^\/ask-moyna(\/|$)/];

/** Renders the (server-rendered) footer everywhere except the full-screen pages above. */
export function FooterGate({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  return NO_FOOTER.some((re) => re.test(pathname)) ? null : <>{children}</>;
}
