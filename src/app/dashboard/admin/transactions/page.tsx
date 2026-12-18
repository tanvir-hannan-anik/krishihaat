import type { Metadata } from "next";
import { AdminTransactions } from "@/features/admin/components/AdminTransactions";

export const metadata: Metadata = { title: "Transactions" };

export default function Page() {
  return <AdminTransactions />;
}
