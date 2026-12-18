import type { Metadata } from "next";
import { OperatorOverview } from "@/features/operator/components/OperatorOverview";

export const metadata: Metadata = { title: "Operator dashboard" };

export default function OperatorDashboardPage() {
  return <OperatorOverview />;
}
