import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const SRC = {
  color: "/brand/krishihaat-logo-horizontal.svg",
  white: "/brand/krishihaat-logo-horizontal-white.svg",
  mark: "/brand/krishihaat-mark.svg",
} as const;

/**
 * The KrishiHaat logo: same artwork and height on every page (UI requirement).
 * `mark` is the basket alone, for the collapsed dashboard sidebar.
 */
export function Logo({ variant = "color", className }: { variant?: keyof typeof SRC; className?: string }) {
  const isMark = variant === "mark";
  return (
    <Link href="/" aria-label="KrishiHaat home" className={cn("inline-flex shrink-0 items-center", className)}>
      <Image
        src={SRC[variant]}
        alt="KrishiHaat"
        width={isMark ? 32 : 148}
        height={32}
        priority
        className={isMark ? "size-8" : "h-8 w-auto"}
      />
    </Link>
  );
}
