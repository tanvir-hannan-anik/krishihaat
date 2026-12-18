"use client";

import { AnimatePresence, motion, useMotionValue, useSpring, type TargetAndTransition } from "motion/react";
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import type { MoynaActivity } from "../activities";

/*
 * Moyna, full body, as a rig: the SAME shapes and colours as the kit's pose SVGs (public/moyna/*.svg,
 * 200×200), split into parts that move on their own (head, eyes, lids, beak, wings, legs). Props
 * (sunglasses, headphones, hat, gloves, notes…) are separate layers on top, so she is never redrawn.
 */

const C = {
  body: "#1F2B25",
  belly: "#2A3B32",
  shine: "#34493D",
  tip: "#E9EEE9",
  yellow: "#F7C81E",
  pupil: "#141A16",
  beak: "#F5A21B",
  beakLow: "#D9780F",
  mouth: "#8A2F1E",
  feet: "#E58E12",
  red: "#C7342F",
  green: "#2C7A4E",
  cream: "#F4EEDC",
};

type Eyes = "open" | "happy" | "closed" | "wink" | "cross" | "wide" | "half" | "up";
type Beak = "closed" | "open" | "sing" | "tongue";
type Wings = "down" | "up" | "waveR" | "think" | "gloves" | "akimbo";
type Prop =
  | "shades"
  | "headphones"
  | "notes"
  | "zzz"
  | "burst"
  | "hearts"
  | "blush"
  | "mangoes"
  | "hat"
  | "confetti"
  | "sparkle"
  | "stars"
  | "puff"
  | "thought";

type Spec = {
  eyes: Eyes;
  beak: Beak;
  wings: Wings;
  brows?: "angry" | "one";
  blink?: boolean;
  track?: boolean;
  props?: Prop[];
  body?: TargetAndTransition;
  head?: TargetAndTransition;
  wingL?: TargetAndTransition;
  wingR?: TargetAndTransition;
  legL?: TargetAndTransition;
  legR?: TargetAndTransition;
};

const loop = (duration: number, extra: object = {}) => ({ duration, repeat: Infinity, ease: "easeInOut" as const, ...extra });
const REST = { rotate: 0, x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, transition: { duration: 0.35 } };

const SPECS: Record<MoynaActivity, Spec> = {
  wave: {
    eyes: "open", beak: "closed", wings: "waveR", blink: true, track: true, props: ["burst"],
    body: { y: [0, -4, 0], transition: loop(1.2) },
    wingR: { rotate: [0, -18, 8, -18, 0], transition: loop(1) },
  },
  idle: {
    eyes: "open", beak: "closed", wings: "down", blink: true, track: true,
    body: { y: [0, -3, 0], transition: loop(2.4) },
    head: { rotate: [0, 7, 7, -6, -6, 0], transition: loop(5) },
  },
  listen: {
    eyes: "open", beak: "closed", wings: "down", blink: true, track: true,
    body: { y: [0, -2, 0], transition: loop(2.2) },
    head: { rotate: [0, -9, -9, 0], transition: loop(3.2) },
  },
  think: {
    eyes: "up", beak: "closed", wings: "think", props: ["thought"],
    body: { y: [0, -2, 0], transition: loop(1.8) },
    head: { rotate: [0, -5, 0, 5, 0], transition: loop(2.4) },
  },
  cool: {
    eyes: "open", beak: "closed", wings: "akimbo", props: ["shades", "sparkle"],
    body: { y: [0, -3, 0], rotate: [0, -2, 0, 2, 0], transition: loop(1.1) },
    head: { rotate: [0, -5, 0], y: [0, 2, 0], transition: loop(0.55) },
    wingL: { rotate: 28, transition: { duration: 0.4 } },
    wingR: { rotate: -28, transition: { duration: 0.4 } },
  },
  dance: {
    eyes: "happy", beak: "open", wings: "down", props: ["headphones", "notes"],
    body: { rotate: [-10, 10, -10], y: [0, -10, 0, -10, 0], transition: loop(0.9) },
    head: { rotate: [6, -6, 6], transition: loop(0.45) },
    wingL: { rotate: [0, 40, 0, 0, 0], transition: loop(0.9) },
    wingR: { rotate: [0, 0, 0, -40, 0], transition: loop(0.9) },
    legL: { rotate: [0, -22, 0, 0, 0], transition: loop(0.9) },
    legR: { rotate: [0, 0, 0, 22, 0], transition: loop(0.9) },
  },
  sing: {
    eyes: "happy", beak: "sing", wings: "up", props: ["notes"],
    body: { rotate: [-5, 5, -5], transition: loop(1.6) },
    head: { rotate: [-8, 8, -8], transition: loop(1.6) },
    wingL: { rotate: [0, -10, 0], transition: loop(0.8) },
    wingR: { rotate: [0, 10, 0], transition: loop(0.8) },
  },
  wink: {
    eyes: "wink", beak: "closed", wings: "waveR", props: ["sparkle"],
    head: { rotate: [0, -12, -12, -12, 0], transition: loop(1.6, { repeatDelay: 0.3 }) },
    wingR: { rotate: [0, -10, 0], transition: loop(0.8) },
  },
  funny: {
    eyes: "cross", beak: "tongue", wings: "down",
    body: { scaleX: [1, 1.12, 0.92, 1.08, 1], scaleY: [1, 0.88, 1.1, 0.94, 1], transition: loop(1.1) },
    head: { rotate: [0, 10, -10, 0], transition: loop(0.9) },
    wingL: { rotate: [0, 50, 0], transition: loop(0.5) },
    wingR: { rotate: [0, -50, 0], transition: loop(0.5) },
  },
  fight: {
    eyes: "open", beak: "closed", wings: "gloves", brows: "angry", props: ["stars"],
    body: { x: [0, -4, 4, -4, 0], y: [0, -5, 0, -5, 0], transition: loop(0.7) },
    head: { rotate: [0, -4, 4, 0], transition: loop(0.7) },
    wingL: { rotate: [0, 75, 0, 0, 0], transition: loop(0.7) },
    wingR: { rotate: [0, 0, 0, -75, 0], transition: loop(0.7) },
  },
  attitude: {
    eyes: "half", beak: "closed", wings: "akimbo", brows: "one", props: ["puff"],
    body: { rotate: -3, y: [0, -2, 0], transition: loop(1.6) },
    head: { rotate: [-12, -10, -12], x: -3, transition: loop(1.6) },
    wingL: { rotate: 30, transition: { duration: 0.4 } },
    wingR: { rotate: -30, transition: { duration: 0.4 } },
  },
  sleep: {
    eyes: "closed", beak: "closed", wings: "down", props: ["zzz"],
    body: { scale: [1, 1.03, 1], y: [0, 1, 0], transition: loop(3) },
    head: { rotate: [10, 13, 10], y: [3, 5, 3], transition: loop(3) },
  },
  wake: {
    eyes: "wide", beak: "open", wings: "up", props: ["burst"],
    body: { y: [0, -34, 0, -8, 0], rotate: [0, -8, 6, 0, 0], transition: { duration: 0.9 } },
    head: { rotate: [10, -6, 0], transition: { duration: 0.5 } },
  },
  juggle: {
    eyes: "up", beak: "open", wings: "up", props: ["mangoes"],
    body: { y: [0, -3, 0], transition: loop(0.6) },
    wingL: { rotate: [0, -14, 0], transition: loop(0.6) },
    wingR: { rotate: [0, 14, 0], transition: loop(0.6, { delay: 0.3 }) },
  },
  party: {
    eyes: "happy", beak: "open", wings: "up", props: ["hat", "confetti"],
    body: { y: [0, -22, 0], scale: [1, 1.05, 1], transition: loop(0.8) },
    head: { rotate: [-4, 4, -4], transition: loop(0.8) },
    wingL: { rotate: [0, -16, 0], transition: loop(0.4) },
    wingR: { rotate: [0, 16, 0], transition: loop(0.4) },
  },
  spin: {
    eyes: "happy", beak: "open", wings: "up", props: ["burst"],
    body: { rotate: [0, 360], y: [0, -26, 0], transition: { duration: 1.1, repeat: Infinity, repeatDelay: 0.4, ease: "easeInOut" } },
  },
  love: {
    eyes: "happy", beak: "closed", wings: "down", props: ["hearts", "blush"],
    body: { rotate: [-5, 5, -5], transition: loop(2) },
    head: { rotate: [-6, 6, -6], transition: loop(2) },
  },
};

const fill = (origin: string): CSSProperties => ({ transformBox: "fill-box", transformOrigin: origin });

/* ── Kit parts ─────────────────────────────────────────────────────────── */

function Eyes({ mode, blink, px, py }: { mode: Eyes; blink?: boolean; px: ReturnType<typeof useSpring>; py: ReturnType<typeof useSpring> }) {
  if (mode === "happy") {
    return (
      <g>
        <path d="M64 84 Q78 68 92 84" stroke="#FFFFFF" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M108 84 Q122 68 136 84" stroke="#FFFFFF" strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>
    );
  }
  if (mode === "closed") {
    return (
      <g>
        <path d="M64 82 Q78 92 92 82" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M108 82 Q122 92 136 82" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    );
  }
  const wide = mode === "wide";
  const r = wide ? 18 : 16;
  const pr = wide ? 6.5 : 9.5;
  const offset = mode === "cross" ? [6, -6] : mode === "up" ? [-2, -2] : [0, 0];
  const dy = mode === "up" ? -4 : 0;
  const one = (cx: number, i: number) => (
    <g key={cx}>
      <circle cx={cx} cy={80} r={r} fill="#FFFFFF" />
      <motion.g style={mode === "open" || mode === "half" || mode === "wink" ? { x: px, y: py } : undefined}>
        <circle cx={cx + (i === 0 ? 2 : -2) + offset[i]} cy={82 + dy} r={pr} fill={C.pupil} />
        <circle cx={cx + (i === 0 ? 6 : 2) + offset[i]} cy={77 + dy} r={wide ? 2.6 : 3.6} fill="#FFFFFF" />
      </motion.g>
      {/* Eyelid: a head-coloured disc that scales down from the top (blink, half-closed). */}
      {(blink || mode === "half") && (
        <motion.circle
          cx={cx}
          cy={80}
          r={r + 0.5}
          fill={C.body}
          style={fill("50% 0%")}
          initial={{ scaleY: 0 }}
          animate={
            mode === "half"
              ? { scaleY: 0.52 }
              : { scaleY: [0, 0, 1, 0, 0, 1, 0], transition: { duration: 4.2, times: [0, 0.55, 0.58, 0.61, 0.88, 0.9, 0.93], repeat: Infinity } }
          }
        />
      )}
    </g>
  );
  if (mode === "wink") {
    return (
      <g>
        {one(78, 0)}
        <path d="M108 84 Q122 70 136 84" stroke="#FFFFFF" strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>
    );
  }
  return <g>{[78, 122].map((cx, i) => one(cx, i))}</g>;
}

function Beak({ mode }: { mode: Beak }) {
  if (mode === "closed") {
    return (
      <g>
        <path d="M85 96 Q100 88 115 96 Q110 108 101 120 Q99 121 98 119 Q90 108 85 96 Z" fill={C.beak} />
        <path d="M100 104 Q104 110 101 120 Q99 121 98 119 Q94 112 92 104 Z" fill={C.beakLow} />
      </g>
    );
  }
  return (
    <g>
      <path d="M86 96 Q100 89 114 96 L100 108 Z" fill={C.beak} />
      <motion.g
        style={fill("50% 0%")}
        animate={mode === "sing" ? { scaleY: [0.25, 1, 0.45, 1, 0.25] } : mode === "tongue" ? { scaleY: [1, 0.9, 1] } : { scaleY: [1, 0.6, 1] }}
        transition={mode === "sing" ? loop(0.9) : loop(mode === "tongue" ? 0.5 : 1.4)}
      >
        <path d="M89 104 Q100 108 111 104 L100 122 Z" fill={C.beakLow} />
        <path d="M92 104 Q100 109 108 104 L100 115 Z" fill={C.mouth} />
        {mode === "tongue" && (
          <motion.ellipse cx={100} cy={121} rx={6} ry={8} fill="#E8737E" animate={{ ry: [8, 10, 8], x: [-1, 1, -1] }} transition={loop(0.4)} />
        )}
      </motion.g>
    </g>
  );
}

const WING_L_DOWN = (
  <>
    <path d="M58 128 C44 140 46 164 62 172 C64 156 66 144 68 132 Z" fill={C.belly} />
    <path d="M52 156 C54 164 58 168 62 170 C62 162 62 158 60 152 Z" fill={C.tip} />
  </>
);
const WING_R_DOWN = (
  <>
    <path d="M142 128 C156 140 154 164 138 172 C136 156 134 144 132 132 Z" fill={C.belly} />
    <path d="M148 156 C146 164 142 168 138 170 C138 162 138 158 140 152 Z" fill={C.tip} />
  </>
);
const WING_R_UP = (
  <>
    <path d="M140 130 C160 122 176 102 180 76 C166 82 152 98 136 118 Z" fill={C.belly} />
    <path d="M172 86 C176 84 179 80 180 76 C179 86 176 92 172 96 Z" fill={C.tip} />
  </>
);
const WING_L_UP = (
  <>
    <path d="M60 130 C40 122 24 102 20 76 C34 82 48 98 64 118 Z" fill={C.belly} />
    <path d="M28 86 C24 84 21 80 20 76 C21 86 24 92 28 96 Z" fill={C.tip} />
  </>
);
const WING_R_THINK = (
  <>
    <path d="M140 128 C150 146 134 154 112 146 C120 138 128 132 132 122 Z" fill={C.belly} />
    <path d="M116 146 C112 144 110 140 112 138 C116 140 120 142 124 142 Z" fill={C.tip} />
  </>
);
const Glove = ({ cx }: { cx: number }) => (
  <g>
    <rect x={cx - 9} y={156} width={18} height={7} rx={2} fill="#FFFFFF" />
    <circle cx={cx} cy={171} r={13} fill={C.red} />
    <path d={`M${cx - 8} ${168} q4 -6 9 -4`} stroke="#FFFFFF" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity={0.5} />
  </g>
);

function WingsPart({ mode, wingL, wingR }: { mode: Wings; wingL?: TargetAndTransition; wingR?: TargetAndTransition }) {
  const raisedL = mode === "up";
  const raisedR = mode === "up" || mode === "waveR";
  return (
    <>
      <motion.g style={fill(raisedL ? "100% 100%" : "100% 0%")} animate={wingL ?? REST}>
        {raisedL ? WING_L_UP : WING_L_DOWN}
        {mode === "gloves" && <Glove cx={57} />}
      </motion.g>
      <motion.g style={fill(raisedR ? "0% 100%" : "0% 0%")} animate={wingR ?? REST}>
        {raisedR ? WING_R_UP : mode === "think" ? WING_R_THINK : WING_R_DOWN}
        {mode === "gloves" && <Glove cx={143} />}
        {raisedR && <path d="M180 66 l6 -6 M188 80 l8 -2 M170 62 l2 -8" stroke={C.beak} strokeWidth="3" strokeLinecap="round" />}
      </motion.g>
    </>
  );
}

function Gamcha({ id }: { id: string }) {
  const band = "M52.0 124 Q100 140 148.0 124 L148.0 138 Q100 154 52.0 138 Z";
  return (
    <g>
      <clipPath id={id}>
        <path d={band} />
      </clipPath>
      <path d={band} fill={C.cream} />
      <g clipPath={`url(#${id})`}>
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={52 + i * 12} y={120} width={6} height={34} fill={i % 2 ? C.green : C.red} />
        ))}
        <rect x={52} y={134} width={96} height={4} fill={C.red} opacity={0.8} />
      </g>
      <path d="M122 138 l10 30 l-14 -4 z" fill={C.red} />
      <path d="M126 138 l-2 28 l-12 2 z" fill={C.green} />
      <path d="M130 165 l2 6 M125 166 l0 6 M120 166 l-1 6" stroke={C.red} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx={124} cy={139} r={6} fill={C.red} />
      <circle cx={124} cy={139} r={2.5} fill={C.green} />
    </g>
  );
}

/* ── Props ─────────────────────────────────────────────────────────────── */

const drop = { initial: { y: -70, opacity: 0 }, animate: { y: 0, opacity: 1 }, exit: { y: -70, opacity: 0 }, transition: { type: "spring" as const, stiffness: 260, damping: 16 } };
const pop = { initial: { scale: 0, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0, opacity: 0 } };

function Shades({ gradientId }: { gradientId: string }) {
  return (
    <motion.g {...drop}>
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1">
          <stop offset="0" stopColor={C.red} />
          <stop offset="0.5" stopColor={C.yellow} />
          <stop offset="1" stopColor={C.green} />
        </linearGradient>
      </defs>
      <path d="M50 72 L58 70 M150 72 L142 70" stroke={`url(#${gradientId})`} strokeWidth="4" strokeLinecap="round" />
      <path d="M56 70 Q56 64 62 64 H94 Q98 64 98 70 V78 Q98 94 82 94 H70 Q56 94 56 80 Z" fill={C.pupil} stroke={`url(#${gradientId})`} strokeWidth="3.5" />
      <path d="M102 70 Q102 64 106 64 H138 Q144 64 144 70 V80 Q144 94 130 94 H118 Q102 94 102 78 Z" fill={C.pupil} stroke={`url(#${gradientId})`} strokeWidth="3.5" />
      <path d="M97 70 Q100 66 103 70" stroke={`url(#${gradientId})`} strokeWidth="3.5" fill="none" />
      <motion.path d="M64 88 L74 68 M70 90 L78 74" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" animate={{ opacity: [0, 0.8, 0], x: [0, 14, 28] }} transition={loop(1.8, { repeatDelay: 0.6 })} />
      <motion.path d="M110 88 L120 68" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" animate={{ opacity: [0, 0.8, 0], x: [0, 14, 28] }} transition={loop(1.8, { repeatDelay: 0.6, delay: 0.2 })} />
    </motion.g>
  );
}

function Headphones() {
  return (
    <motion.g {...drop}>
      <path d="M46 84 Q46 18 100 18 Q154 18 154 84" stroke={C.red} strokeWidth="7" fill="none" strokeLinecap="round" />
      <rect x={36} y={70} width={18} height={30} rx={8} fill={C.green} />
      <rect x={146} y={70} width={18} height={30} rx={8} fill={C.green} />
      <rect x={40} y={76} width={6} height={18} rx={3} fill={C.yellow} />
      <rect x={154} y={76} width={6} height={18} rx={3} fill={C.yellow} />
    </motion.g>
  );
}

function PartyHat() {
  return (
    <motion.g {...drop}>
      <g transform="rotate(14 100 20)">
        <path d="M84 34 L100 -16 L116 34 Z" fill={C.red} />
        <path d="M89 20 L111 20 M93 6 L107 6" stroke={C.yellow} strokeWidth="4" />
        <circle cx={100} cy={-17} r={6} fill={C.yellow} />
      </g>
    </motion.g>
  );
}

function Note({ x, delay, color }: { x: number; delay: number; color: string }) {
  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0], y: [70, 40, 10, -20], x: [x, x + 8, x - 6, x + 4], rotate: [0, -10, 10, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, delay, ease: "easeOut" }}
    >
      <circle cx={0} cy={0} r={5} fill={color} />
      <path d="M4.5 0 V-17 Q12 -15 12 -8" stroke={color} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </motion.g>
  );
}

function Z({ x, y, size, delay }: { x: number; y: number; size: number; delay: number }) {
  return (
    <motion.path
      d={`M${x} ${y} h${size} l-${size} ${size * 1.1} h${size}`}
      stroke={C.green}
      strokeWidth={3}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      animate={{ opacity: [0, 1, 0], y: [8, -10, -24], x: [0, 4, 8] }}
      transition={{ duration: 2.4, repeat: Infinity, delay }}
    />
  );
}

const HEART = "M0 4 C0 -2 8 -4 8 2 C8 -4 16 -2 16 4 C16 10 8 14 8 17 C8 14 0 10 0 4 Z";
const STAR4 = "M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z";
const CONFETTI = [
  { x: 14, d: 0, c: C.red },
  { x: 40, d: 0.5, c: C.yellow },
  { x: 66, d: 1.1, c: C.green },
  { x: 132, d: 0.3, c: C.yellow },
  { x: 160, d: 0.8, c: C.red },
  { x: 186, d: 1.3, c: C.green },
  { x: 100, d: 1.6, c: C.red },
];

function Mango({ delay }: { delay: number }) {
  // Cascade over her head: up from the left wing, across, down to the right wing.
  return (
    <motion.g
      animate={{ x: [30, 50, 100, 150, 170, 150, 100, 50, 30], y: [60, 0, -26, 0, 60, 0, -26, 0, 60] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: "linear", delay }}
    >
      <motion.g animate={{ rotate: [0, 360] }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} style={fill("50% 50%")}>
        <ellipse cx={0} cy={0} rx={8} ry={10} fill={C.beak} />
        <ellipse cx={-2} cy={-3} rx={3} ry={4} fill={C.yellow} opacity={0.7} />
        <path d="M1 -10 Q6 -16 11 -12 Q6 -9 1 -10 Z" fill={C.green} />
      </motion.g>
    </motion.g>
  );
}

function Props({ props }: { props: Prop[] }) {
  const has = (p: Prop) => props.includes(p);
  return (
    <AnimatePresence>
      {has("notes") && (
        <motion.g key="notes" exit={{ opacity: 0 }}>
          <Note x={160} delay={0} color={C.green} />
          <Note x={176} delay={0.8} color={C.red} />
          <Note x={34} delay={1.4} color={"#9A6A06"} />
        </motion.g>
      )}
      {has("zzz") && (
        <motion.g key="zzz" exit={{ opacity: 0 }}>
          <Z x={146} y={46} size={12} delay={0} />
          <Z x={164} y={26} size={9} delay={0.8} />
          <Z x={180} y={8} size={7} delay={1.6} />
        </motion.g>
      )}
      {has("burst") && (
        <motion.g key="burst" {...pop} style={fill("50% 50%")} transition={{ type: "spring", stiffness: 300, damping: 12 }}>
          <path d="M24 40 l-8 -8 M14 58 l-10 -2 M40 26 l-4 -10 M176 40 l8 -8 M186 58 l10 -2 M160 26 l4 -10" stroke={C.beak} strokeWidth="3.5" strokeLinecap="round" />
        </motion.g>
      )}
      {has("hearts") && (
        <motion.g key="hearts" exit={{ opacity: 0 }}>
          {[{ x: 150, d: 0 }, { x: 34, d: 0.7 }, { x: 168, d: 1.3 }].map((h) => (
            <motion.path
              key={h.x}
              d={HEART}
              fill={C.red}
              animate={{ opacity: [0, 1, 0], y: [80, 30, -10], x: [h.x, h.x - 6, h.x + 4], scale: [0.6, 1, 0.8] }}
              transition={{ duration: 2.2, repeat: Infinity, delay: h.d }}
            />
          ))}
        </motion.g>
      )}
      {has("mangoes") && (
        <motion.g key="mangoes" exit={{ opacity: 0 }}>
          <Mango delay={0} />
          <Mango delay={0.8} />
          <Mango delay={1.6} />
        </motion.g>
      )}
      {has("confetti") && (
        <motion.g key="confetti" exit={{ opacity: 0 }}>
          {CONFETTI.map((c) => (
            <motion.rect
              key={c.x}
              x={c.x}
              y={-30}
              width={6}
              height={10}
              rx={1.5}
              fill={c.c}
              animate={{ y: [-30, 190], rotate: [0, 540], opacity: [1, 1, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: c.d, ease: "easeIn" }}
            />
          ))}
        </motion.g>
      )}
      {has("stars") && (
        <motion.g key="stars" exit={{ opacity: 0 }}>
          <g transform="translate(20 150)">
            <motion.path d={STAR4} fill={C.yellow} animate={{ scale: [0, 1.4, 0] }} transition={loop(0.7, { times: [0, 0.3, 0.6] })} style={fill("50% 50%")} />
          </g>
          <g transform="translate(180 150)">
            <motion.path d={STAR4} fill={C.yellow} animate={{ scale: [0, 0, 1.4, 0] }} transition={loop(0.7, { times: [0, 0.5, 0.8, 1] })} style={fill("50% 50%")} />
          </g>
        </motion.g>
      )}
      {has("thought") && (
        <motion.g key="thought" exit={{ opacity: 0 }}>
          {[
            { cx: 160, cy: 40, r: 5 },
            { cx: 174, cy: 26, r: 7 },
            { cx: 190, cy: 10, r: 8 },
          ].map((d, i) => (
            <motion.circle key={d.cx} {...d} fill={C.green} animate={{ opacity: [0.2, 1, 0.2] }} transition={loop(1.2, { delay: i * 0.25 })} />
          ))}
        </motion.g>
      )}
      {has("puff") && (
        <motion.g key="puff" exit={{ opacity: 0 }}>
          {[0, 0.25, 0.5].map((d, i) => (
            <motion.circle
              key={d}
              cx={78}
              cy={114}
              r={4 + i}
              fill="#DCE1D8"
              animate={{ x: [0, -26 - i * 6], y: [0, -6 + i * 4], opacity: [0, 0.9, 0], scale: [0.6, 1.2] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: d, repeatDelay: 1 }}
            />
          ))}
        </motion.g>
      )}
    </AnimatePresence>
  );
}

function HeadProps({ props, gradientId, browMode }: { props: Prop[]; gradientId: string; browMode?: Spec["brows"] }) {
  const has = (p: Prop) => props.includes(p);
  return (
    <>
      {browMode === "angry" && (
        <g>
          <path d="M60 64 L92 70" stroke={C.body} strokeWidth="7" strokeLinecap="round" />
          <path d="M140 64 L108 70" stroke={C.body} strokeWidth="7" strokeLinecap="round" />
        </g>
      )}
      {browMode === "one" && <path d="M142 62 L106 70" stroke={C.body} strokeWidth="7" strokeLinecap="round" />}
      <AnimatePresence>
        {has("blush") && (
          <motion.g key="blush" initial={{ opacity: 0 }} animate={{ opacity: 0.75 }} exit={{ opacity: 0 }}>
            <ellipse cx={64} cy={104} rx={9} ry={5} fill="#F08A8A" />
            <ellipse cx={136} cy={104} rx={9} ry={5} fill="#F08A8A" />
          </motion.g>
        )}
        {has("sparkle") && (
          <g key="sparkle" transform="translate(152 58)">
            <motion.path
              d={STAR4}
              fill={C.yellow}
              initial={{ scale: 0 }}
              animate={{ scale: [0.4, 1.2, 0.4], rotate: [0, 90, 180] }}
              exit={{ scale: 0 }}
              transition={loop(1.2)}
              style={fill("50% 50%")}
            />
          </g>
        )}
        {has("shades") && <Shades key="shades" gradientId={gradientId} />}
        {has("headphones") && <Headphones key="hp" />}
        {has("hat") && <PartyHat key="hat" />}
      </AnimatePresence>
    </>
  );
}

/* ── The character ─────────────────────────────────────────────────────── */

/**
 * Full-body Moyna doing `activity`. Her eyes follow the pointer while she is idle, waving or listening.
 * Purely decorative (aria-hidden): the button around her carries the label.
 */
export function MoynaCharacter({ activity, size = 120, className }: { activity: MoynaActivity; size?: number; className?: string }) {
  const spec = SPECS[activity];
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const px = useSpring(tx, { stiffness: 200, damping: 18 });
  const py = useSpring(ty, { stiffness: 200, damping: 18 });

  useEffect(() => {
    if (!spec.track) {
      tx.set(0);
      ty.set(0);
      return;
    }
    const onMove = (e: PointerEvent) => {
      const box = ref.current?.getBoundingClientRect();
      if (!box) return;
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height * 0.4;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 160) * 4.5;
      tx.set((dx / d) * k);
      ty.set((dy / d) * k);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [spec.track, tx, ty]);

  const props = spec.props ?? [];
  const head = (children: ReactNode) => (
    <motion.g style={fill("50% 95%")} animate={spec.head ?? REST}>
      {children}
    </motion.g>
  );

  return (
    <svg ref={ref} viewBox="-10 -30 220 230" width={size} height={size * (230 / 220)} className={className} overflow="visible" aria-hidden focusable="false">
      <ellipse cx={100} cy={190} rx={40} ry={5} fill="#000" opacity={0.12} />
      <motion.g style={fill("50% 100%")} animate={spec.body ?? REST}>
        {/* legs */}
        <motion.g style={fill("50% 0%")} animate={spec.legL ?? REST}>
          <path d="M88 178 l-6 9 M88 178 l0 10 M88 178 l6 9" stroke={C.feet} strokeWidth="4.5" strokeLinecap="round" />
        </motion.g>
        <motion.g style={fill("50% 0%")} animate={spec.legR ?? REST}>
          <path d="M112 178 l-6 9 M112 178 l0 10 M112 178 l6 9" stroke={C.feet} strokeWidth="4.5" strokeLinecap="round" />
        </motion.g>
        {/* body */}
        <ellipse cx={100} cy={146} rx={46} ry={38} fill={C.body} />
        <ellipse cx={100} cy={156} rx={30} ry={24} fill={C.belly} />
        {/* head (back): crest, skull, shine */}
        {head(
          <>
            <path d="M84 30 C80 18 86 10 94 8 C92 16 94 22 98 30 Z" fill={C.body} />
            <path d="M94 29 C96 18 104 13 112 14 C106 20 104 25 104 31 Z" fill={C.body} />
            <circle cx={100} cy={82} r={54} fill={C.body} />
            <path d="M60 64 C68 44 86 33 104 32 C86 42 72 54 66 76 Z" fill={C.shine} />
          </>,
        )}
        <WingsPart mode={spec.wings} wingL={spec.wingL} wingR={spec.wingR} />
        {/* head (face): cheeks, eyes, beak, brows, hats and glasses */}
        {head(
          <>
            <path d="M50 88 C48 102 56 114 70 116 C80 116 84 110 82 104 C72 106 62 100 58 88 Z" fill={C.yellow} />
            <path d="M150 88 C152 102 144 114 130 116 C120 116 116 110 118 104 C128 106 138 100 142 88 Z" fill={C.yellow} />
            <Eyes mode={spec.eyes} blink={spec.blink} px={px} py={py} />
            <Beak mode={spec.beak} />
            <HeadProps props={props} gradientId={`kh${raw}g`} browMode={spec.brows} />
          </>,
        )}
        <Gamcha id={`kh${raw}c`} />
      </motion.g>
      <Props props={props} />
    </svg>
  );
}
