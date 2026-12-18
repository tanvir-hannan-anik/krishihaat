"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/** Staggered entrance for the hero copy and buttons (H2). Children animate in order. */
export function HeroIntro({ children }: { children: ReactNode[] }) {
  return (
    <>
      {children.map((child, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          {child}
        </motion.div>
      ))}
    </>
  );
}
