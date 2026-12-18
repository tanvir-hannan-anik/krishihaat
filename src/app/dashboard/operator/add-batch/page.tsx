import type { Metadata } from "next";
import { AddBatchView } from "@/features/operator/components/BatchFormView";

export const metadata: Metadata = { title: "Add a batch" };

export default function Page() {
  return <AddBatchView />;
}
