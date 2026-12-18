import type { Metadata } from "next";
import { AdminBatches } from "@/features/admin/components/AdminBatches";

export const metadata: Metadata = { title: "All batches" };

export default function Page() {
  return <AdminBatches />;
}
