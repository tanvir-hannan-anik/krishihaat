"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Everything the corner Moyna can be up to. `listen` and `think` are set by the chat, never picked at random. */
export type MoynaActivity =
  | "wave"
  | "idle"
  | "cool"
  | "dance"
  | "sing"
  | "wink"
  | "funny"
  | "fight"
  | "attitude"
  | "sleep"
  | "wake"
  | "juggle"
  | "party"
  | "spin"
  | "love"
  | "listen"
  | "think";

/** How long each activity lasts and how often it comes up. */
const PLAN: Record<Exclude<MoynaActivity, "listen" | "think">, { ms: number; weight: number }> = {
  wave: { ms: 3600, weight: 1 },
  idle: { ms: 4200, weight: 2 },
  cool: { ms: 6500, weight: 2 },
  dance: { ms: 6500, weight: 2 },
  sing: { ms: 6000, weight: 2 },
  wink: { ms: 3200, weight: 2 },
  funny: { ms: 4200, weight: 2 },
  fight: { ms: 5000, weight: 2 },
  attitude: { ms: 4800, weight: 2 },
  sleep: { ms: 6500, weight: 1 },
  wake: { ms: 2000, weight: 0 }, // only after sleep, or when someone pokes her
  juggle: { ms: 6000, weight: 2 },
  party: { ms: 5000, weight: 2 },
  spin: { ms: 2600, weight: 1 },
  love: { ms: 4200, weight: 1 },
};

const RANDOM = (Object.keys(PLAN) as (keyof typeof PLAN)[]).filter((a) => PLAN[a].weight > 0);
const REACTIONS: MoynaActivity[] = ["wave", "wink", "love", "party", "spin"];

function pick(recent: MoynaActivity[]): MoynaActivity {
  const pool = RANDOM.filter((a) => !recent.includes(a));
  const total = pool.reduce((s, a) => s + PLAN[a].weight, 0);
  let r = Math.random() * total;
  for (const a of pool) {
    r -= PLAN[a].weight;
    if (r <= 0) return a;
  }
  return pool[0] ?? "idle";
}

/**
 * Keeps Moyna busy: a new random activity every few seconds, never one of the last three, sleep is always
 * followed by waking up. `forced` (the chat is open / waiting) overrides it; `react()` is a poke (hover/tap):
 * a sleeping Moyna wakes up, an awake one reacts.
 */
export function useMoynaActivity(forced: MoynaActivity | null) {
  const [current, setCurrent] = useState<MoynaActivity>("wave");
  const recent = useRef<MoynaActivity[]>(["wave"]);
  const [tick, setTick] = useState(0);

  const go = useCallback((next: MoynaActivity) => {
    recent.current = [next, ...recent.current].slice(0, 3);
    setCurrent(next);
    setTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (forced) return;
    const plan = current in PLAN ? PLAN[current as keyof typeof PLAN] : PLAN.idle;
    const t = window.setTimeout(() => go(current === "sleep" ? "wake" : pick(recent.current)), plan.ms);
    return () => window.clearTimeout(t);
  }, [current, tick, forced, go]);

  const react = useCallback(() => {
    if (forced) return;
    if (current === "sleep") return go("wake");
    if (REACTIONS.includes(current) || current === "wake") return;
    go(REACTIONS[Math.floor(Math.random() * REACTIONS.length)]);
  }, [current, forced, go]);

  return { activity: forced ?? current, react, key: forced ? `f-${forced}` : `a-${tick}` };
}
