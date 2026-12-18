import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/features/dashboard/components/DashboardPlaceholder";

export const metadata: Metadata = { title: "My batches" };

export default function Page() {
  return <DashboardPlaceholder role="operator" title="My batches" description="Your batches, with edit, dispatch, deliver and cancel actions, will be listed here." />;
}
