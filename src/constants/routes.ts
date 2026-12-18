import type { Role } from "@/types/auth";

/** Each role's dashboard home. */
export const ROLE_HOME: Record<Role, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export const ROLE_LABEL: Record<Role, string> = { user: "Buyer", operator: "Operator", admin: "Admin" };

export const asRole = (value: unknown): Role =>
  value === "operator" || value === "admin" ? value : "user";

export const roleHome = (role: unknown) => ROLE_HOME[asRole(role)];

/**
 * Only same-site relative paths are accepted as post-login redirects (no open redirects):
 * must start with "/" but not "//" or "/\", and must not point back at the auth pages.
 */
export function safeRedirect(value: string | null | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  if (/^\/(login|register)(\/|\?|$)/.test(value)) return null;
  return value;
}

/** Routes that need a session (also used by proxy.ts). */
export const PROTECTED_PREFIXES = ["/dashboard", "/payment"];
export const AUTH_PAGES = ["/login", "/register"];
