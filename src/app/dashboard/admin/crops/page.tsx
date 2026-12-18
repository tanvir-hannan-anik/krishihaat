import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/features/dashboard/components/DashboardPlaceholder";

export const metadata: Metadata = { title: "Crops" };

export default function Page() {
  return <DashboardPlaceholder role="admin" title="Crops" description="Add, edit, activate and deactivate the crop catalogue here." />;
}
