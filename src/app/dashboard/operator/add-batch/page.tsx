import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/features/dashboard/components/DashboardPlaceholder";

export const metadata: Metadata = { title: "Add a batch" };

export default function Page() {
  return <DashboardPlaceholder role="operator" title="Add a batch" description="The form to list a new harvest batch will be here." />;
}
