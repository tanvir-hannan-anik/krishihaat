import type { Metadata } from "next";
import { EditBatchView } from "@/features/operator/components/BatchFormView";

export const metadata: Metadata = { title: "Edit batch" };

export default function Page() {
  return <EditBatchView />;
}
