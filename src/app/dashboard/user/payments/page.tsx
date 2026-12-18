import type { Metadata } from "next";
import { BuyerPayments } from "@/features/buyer/components/BuyerPayments";

export const metadata: Metadata = { title: "Payment history" };

export default function Page() {
  return <BuyerPayments />;
}
