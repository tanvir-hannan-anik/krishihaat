"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};

/**
 * A boolean kept in localStorage (e.g. "sidebar collapsed"). Hydration-safe: the server and the
 * first client render use `fallback`, then the stored value is applied.
 */
export function usePersistentFlag(key: string, fallback = false) {
  const value = useSyncExternalStore(
    subscribe,
    () => {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : raw === "1";
    },
    () => fallback,
  );
  const set = useCallback(
    (next: boolean) => {
      window.localStorage.setItem(key, next ? "1" : "0");
      listeners.forEach((l) => l());
    },
    [key],
  );
  return [value, set] as const;
}
