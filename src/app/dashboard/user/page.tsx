import type { Metadata } from "next";
import { BuyerOverview } from "@/features/buyer/components/BuyerOverview";

export const metadata: Metadata = { title: "My dashboard" };

export default function UserDashboardPage() {
  return <BuyerOverview />;
}
