import type { Metadata } from "next";
import { WelcomeCard } from "@/features/dashboard/components/WelcomeCard";

export const metadata: Metadata = { title: "Admin dashboard" };

export default function AdminDashboardPage() {
  return <WelcomeCard />;
}
