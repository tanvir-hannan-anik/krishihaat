"use client";

import Image from "next/image";
import { useState } from "react";
import { resolveImageUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

const FALLBACK = "/photos/haat_baskets.jpg";

/**
 * Batch photo. Operators may use any http(s) image URL (ImgBB, their own site, seed photos), so
 * remote images are not run through the optimiser (no host allow-list to maintain). A broken URL
 * falls back to a neutral market photo, so cards keep their equal height and never show a broken icon.
 */
export function BatchImage({
  src,
  alt,
  className,
  sizes = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  priority,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveImageUrl(src);
  const url = failed || !resolved ? FALLBACK : resolved;
  return (
    <Image
      src={url}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={/^https?:\/\//.test(url)}
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}
