import {
  Box,
  LayoutGrid,
  Leaf,
  type LucideIcon,
  Plus,
  ReceiptText,
  Sprout,
  UserRound,
  UsersRound,
  WalletCards,
} from "lucide-react";
import type { Role } from "@/types/auth";

export type NavLink = { href: string; label: string };

/** Public navbar (L1). "Ask Moyna" is the AI assistant. */
export const PUBLIC_NAV: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest batches" },
  { href: "/ask-moyna", label: "Ask Moyna" },
  { href: "/about", label: "About" },
];

export type DashboardNavItem = NavLink & {
  icon: LucideIcon;
  /** Match only the exact path (overview pages), otherwise any nested path too. */
  exact?: boolean;
  /** Operators see a "waiting for verification" hint on this item until an admin verifies them. */
  needsVerification?: boolean;
};

/** Sidebar menus per role (DL1), in the order of the UI kit screens. */
export const DASHBOARD_NAV: Record<Role, DashboardNavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutGrid, exact: true },
    { href: "/dashboard/user/orders", label: "My orders", icon: Box },
    { href: "/dashboard/user/payments", label: "Payment history", icon: ReceiptText },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutGrid, exact: true },
    { href: "/dashboard/operator/add-batch", label: "Add a batch", icon: Plus, needsVerification: true },
    { href: "/dashboard/operator/my-batches", label: "My batches", icon: Sprout },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutGrid, exact: true },
    { href: "/dashboard/admin/crops", label: "Crops", icon: Leaf },
    { href: "/dashboard/admin/users", label: "Users", icon: UsersRound },
    { href: "/dashboard/admin/batches", label: "All batches", icon: Box },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: WalletCards },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
};

/** Eyebrow above each dashboard page title ("Buyer dashboard", like the kit). */
export const DASHBOARD_EYEBROW: Record<Role, string> = {
  user: "Buyer dashboard",
  operator: "Operator dashboard",
  admin: "Admin dashboard",
};

export const isNavActive = (pathname: string, item: { href: string; exact?: boolean }) =>
  item.exact || item.href === "/" ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
