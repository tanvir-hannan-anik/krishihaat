"use client";

import Image from "next/image";
import { useState } from "react";
import { resolveImageUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

const FALLBACK = "/photos/haat_baskets.jpg";

/** Small square photo in table rows (kit 44 px thumbnails). Any http(s) URL; broken links fall back. */
export function Thumb({
  src,
  alt = "",
  className,
}: {
  src?: string | null;
  alt?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveImageUrl(src);
  const url = failed || !resolved ? FALLBACK : resolved;
  return (
    <span
      className={cn(
        "relative block size-11 shrink-0 overflow-hidden rounded-md bg-sunk",
        className,
      )}
    >
      <Image
        src={url}
        alt={alt}
        fill
        sizes="64px"
        unoptimized={/^https?:\/\//.test(url)}
        onError={() => setFailed(true)}
        className="object-cover"
      />
    </span>
  );
}
