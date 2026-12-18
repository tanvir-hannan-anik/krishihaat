import type { Metadata } from "next";
import { AskMoynaView } from "@/features/moyna/components/AskMoynaView";

export const metadata: Metadata = {
  title: "Ask Moyna",
  description: "Ask Moyna, KrishiHaat's AI harvest helper, about crops, prices, delivery and storage. She answers from the batches open right now.",
};

/** /ask-moyna (kit 05): the full-page chat. Same conversation as the floating launcher. */
export default function AskMoynaPage() {
  return <AskMoynaView />;
}
