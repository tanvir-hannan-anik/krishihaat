import type { Metadata } from "next";
import { WelcomeCard } from "@/features/dashboard/components/WelcomeCard";

export const metadata: Metadata = { title: "Operator dashboard" };

export default function OperatorDashboardPage() {
  return <WelcomeCard />;
}
