import Image from "next/image";
import { cn } from "@/lib/utils";

/** Moyna's poses, each with one job (UI kit "Mascot"): hello, talk, think, happy, sorry, sleep. */
export type MoynaPose = "hello" | "talk" | "think" | "happy" | "sorry" | "sleep" | "avatar";

export function Moyna({ pose, size = 120, className, alt = "" }: { pose: MoynaPose; size?: number; className?: string; alt?: string }) {
  return <Image src={`/moyna/moyna-${pose}.svg`} alt={alt} width={size} height={size} className={cn("shrink-0", className)} />;
}
