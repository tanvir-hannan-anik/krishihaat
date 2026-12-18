"use client";

import { AnimatePresence, motion, type TargetAndTransition } from "motion/react";
import { Moyna, type MoynaPose } from "@/components/shared/Moyna";
import { cn } from "@/lib/utils";

/** One small, looping movement per pose (reduced-motion users get the still pose: Providers sets MotionConfig). */
const MOVES: Record<MoynaPose, TargetAndTransition> = {
  hello: { rotate: [0, -6, 6, -4, 0], y: [0, -3, 0], transition: { duration: 1.6, repeat: Infinity, repeatDelay: 1.4 } },
  talk: { y: [0, -4, 0, -2, 0], transition: { duration: 0.9, repeat: Infinity, repeatDelay: 0.6 } },
  think: { rotate: [0, -4, 0, 4, 0], transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" } },
  happy: { y: [0, -12, 0, -6, 0], scale: [1, 1.05, 1, 1.02, 1], transition: { duration: 1, repeat: Infinity, repeatDelay: 1.2 } },
  sorry: { x: [0, -4, 4, -3, 3, 0], transition: { duration: 0.6, repeat: Infinity, repeatDelay: 2.5 } },
  sleep: { scale: [1, 1.03, 1], y: [0, 1, 0], transition: { duration: 3.2, repeat: Infinity, ease: "easeInOut" } },
  avatar: { y: [0, -3, 0], transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" } },
};

/** Moyna in a pose, cross-fading when the pose changes and moving the way that pose moves. */
export function MoynaFigure({ pose, size = 96, className }: { pose: MoynaPose; size?: number; className?: string }) {
  return (
    <div className={cn("relative grid place-items-center", className)} style={{ width: size, height: size }} aria-hidden>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={pose}
          className="absolute inset-0 grid place-items-center"
          initial={{ opacity: 0, scale: 0.85, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 320, damping: 22 }}
        >
          <motion.div animate={MOVES[pose]} style={{ transformOrigin: "50% 90%" }}>
            <Moyna pose={pose} size={size} />
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** Three dots that pulse in turn (kit "Moyna is checking"). */
export function TypingDots({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)} aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className={cn("size-2.5 rounded-full", i === 0 ? "bg-paddy-300" : i === 1 ? "bg-paddy-500" : "bg-paddy-800")}
          animate={{ y: [0, -5, 0], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  );
}
