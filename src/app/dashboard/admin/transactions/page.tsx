import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/features/dashboard/components/DashboardPlaceholder";

export const metadata: Metadata = { title: "Transactions" };

export default function Page() {
  return <DashboardPlaceholder role="admin" title="Transactions" description="All SSLCommerz payments and total valid revenue will be listed here." />;
}
