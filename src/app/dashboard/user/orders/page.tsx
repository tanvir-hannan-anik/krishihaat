import type { Metadata } from "next";
import { BuyerOrders } from "@/features/buyer/components/BuyerOrders";

export const metadata: Metadata = { title: "My orders" };

export default function Page() {
  return <BuyerOrders />;
}
