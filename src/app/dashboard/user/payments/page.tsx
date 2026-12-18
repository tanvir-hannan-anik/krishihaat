import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/features/dashboard/components/DashboardPlaceholder";

export const metadata: Metadata = { title: "Payment history" };

export default function Page() {
  return <DashboardPlaceholder role="user" title="Payment history" description="Every payment you make through SSLCommerz will be listed here." />;
}
