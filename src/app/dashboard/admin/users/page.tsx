import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/features/dashboard/components/DashboardPlaceholder";

export const metadata: Metadata = { title: "Users" };

export default function Page() {
  return <DashboardPlaceholder role="admin" title="Users" description="Every account, with role filters and operator verification, will be listed here." />;
}
