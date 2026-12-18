import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/features/dashboard/components/DashboardPlaceholder";

export const metadata: Metadata = { title: "My orders" };

export default function Page() {
  return <DashboardPlaceholder role="user" title="My orders" description="Your pre-orders with their order and payment status will be listed here." />;
}
