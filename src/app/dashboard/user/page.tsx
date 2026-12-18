import type { Metadata } from "next";
import { WelcomeCard } from "@/features/dashboard/components/WelcomeCard";

export const metadata: Metadata = { title: "My dashboard" };

export default function UserDashboardPage() {
  return <WelcomeCard />;
}
