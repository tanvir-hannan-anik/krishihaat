import { cn } from "@/lib/utils";

const TONE = {
  khata: "text-khata-600",
  paddy: "text-paddy-700",
  plum: "text-plum-700",
  turmeric: "text-turmeric-700",
  muted: "text-muted-foreground",
} as const;

/** Rubber stamp (kit brand primitive): SOLD OUT, PAID, REFUND PENDING. */
export function Stamp({ children, tone = "khata", className }: { children: React.ReactNode; tone?: keyof typeof TONE; className?: string }) {
  return <span className={cn("stamp bg-white/85 uppercase", TONE[tone], className)}>{children}</span>;
}
