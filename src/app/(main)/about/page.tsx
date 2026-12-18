import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "About" };

/** Placeholder until this page's segment is built. */
export default function AboutPage() {
  return <ComingSoon title="About KrishiHaat" body="Our story, from farmer groups to your home, is on its way." />;
}
