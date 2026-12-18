import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/features/dashboard/components/DashboardPlaceholder";

export const metadata: Metadata = { title: "All batches" };

export default function Page() {
  return <DashboardPlaceholder role="admin" title="All batches" description="A read-only list of every batch on the platform will be here." />;
}
