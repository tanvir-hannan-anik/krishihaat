"use client";

import { useSyncExternalStore } from "react";

const MINUTE = 60_000;
const subscribe = (onChange: () => void) => {
  const id = setInterval(onChange, MINUTE);
  return () => clearInterval(id);
};
/** Stable within a minute, so React sees the same snapshot between renders. */
const snapshot = () => Math.floor(Date.now() / MINUTE) * MINUTE;

/**
 * "Now" for countdowns in client components, refreshed every minute. Returns 0 during server
 * rendering and hydration, so callers hide time-relative text until the browser value is known.
 */
export function useNow(): number {
  return useSyncExternalStore(subscribe, snapshot, () => 0);
}
