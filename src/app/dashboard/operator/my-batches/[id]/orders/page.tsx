import type { Metadata } from "next";
import { BatchOrdersView } from "@/features/operator/components/BatchOrdersView";

export const metadata: Metadata = { title: "Orders for this batch" };

export default function Page() {
  return <BatchOrdersView />;
}
