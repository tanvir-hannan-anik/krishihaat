import type { Metadata } from "next";
import { AdminCrops } from "@/features/admin/components/AdminCrops";

export const metadata: Metadata = { title: "Crops" };

export default function Page() {
  return <AdminCrops />;
}
