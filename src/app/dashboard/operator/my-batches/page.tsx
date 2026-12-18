import type { Metadata } from "next";
import { MyBatches } from "@/features/operator/components/MyBatches";

export const metadata: Metadata = { title: "My batches" };

export default function Page() {
  return <MyBatches />;
}
