"use client";

import { useSyncExternalStore } from "react";

/** The two site languages. English is the default and what the server renders. */
export type Lang = "en" | "bn";
export const LANG_KEY = "kh-lang";

const listeners = new Set<() => void>();
let current: Lang | null = null;

function read(): Lang {
  try {
    return window.localStorage.getItem(LANG_KEY) === "bn" ? "bn" : "en";
  } catch {
    return "en";
  }
}

function snapshot(): Lang {
  if (current === null) current = read();
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab switched the language: follow it.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== LANG_KEY) return;
    current = read();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Switches the whole site at once and remembers the choice in this browser (localStorage + cookie). */
export function setLang(lang: Lang) {
  current = lang;
  try {
    window.localStorage.setItem(LANG_KEY, lang);
    document.cookie = `${LANG_KEY}=${lang}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    // private mode: the choice lasts for this page view only
  }
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}

/**
 * The current language. The server (and the first browser render) use English so hydration always
 * matches; a saved Bangla choice is applied right after.
 */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, snapshot, () => "en");
}
