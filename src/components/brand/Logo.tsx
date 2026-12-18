import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** The KrishiHaat logo: same artwork and height on every page (UI requirement). */
export function Logo({ variant = "color", className }: { variant?: "color" | "white"; className?: string }) {
  const src = variant === "white" ? "/brand/krishihaat-logo-horizontal-white.svg" : "/brand/krishihaat-logo-horizontal.svg";
  return (
    <Link href="/" aria-label="KrishiHaat home" className={cn("inline-flex shrink-0 items-center", className)}>
      <Image src={src} alt="KrishiHaat" width={148} height={32} priority className="h-8 w-auto" />
    </Link>
  );
}
