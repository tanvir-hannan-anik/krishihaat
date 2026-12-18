"use client";

import { useSyncExternalStore } from "react";
import type { ChatMessage, Conversation } from "./types";

/*
 * Moyna's chat state, shared by the floating launcher and the /ask-moyna page (one conversation, two views).
 * Conversations are kept in localStorage per account (key includes the user id), so a buyer finds their
 * earlier chats again, and a different account on the same browser never sees them. Guests keep nothing.
 * The server is stateless: each question is sent with the last few turns as history.
 */

export type MoynaState = {
  ownerId: string | null;
  conversations: Conversation[];
  activeId: string | null;
  /** The conversation waiting for an answer, if any. */
  pendingId: string | null;
  /** Floating panel open? */
  open: boolean;
  /** Text in the composer (kept when a question fails, so it can be sent again). */
  draft: string;
  /** A question another part of the page asked the launcher to send (batch tips, home chips). */
  queued: string | null;
};

const MAX_CONVERSATIONS = 20;
const MAX_MESSAGES = 60;
const keyFor = (ownerId: string) => `kh-moyna-v1:${ownerId}`;

const initial: MoynaState = { ownerId: null, conversations: [], activeId: null, pendingId: null, open: false, draft: "", queued: null };
let state: MoynaState = initial;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function persist() {
  if (!state.ownerId || typeof window === "undefined") return;
  try {
    const conversations = state.conversations.slice(0, MAX_CONVERSATIONS).map((c) => ({ ...c, messages: c.messages.slice(-MAX_MESSAGES) }));
    window.localStorage.setItem(keyFor(state.ownerId), JSON.stringify({ conversations, activeId: state.activeId }));
  } catch {
    // storage full or blocked: chat still works for this visit
  }
}

function set(patch: Partial<MoynaState>, save = false) {
  state = { ...state, ...patch };
  if (save) persist();
  emit();
}

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const moynaStore = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },

  /** Load the signed-in account's saved chats (or clear them for a guest / another account). */
  bindOwner(ownerId: string | null) {
    if (state.ownerId === ownerId) return;
    let conversations: Conversation[] = [];
    let activeId: string | null = null;
    if (ownerId && typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(keyFor(ownerId));
        const saved = raw ? (JSON.parse(raw) as { conversations?: Conversation[]; activeId?: string | null }) : null;
        if (saved && Array.isArray(saved.conversations)) {
          conversations = saved.conversations.filter((c) => c && typeof c.id === "string" && Array.isArray(c.messages));
          activeId = conversations.some((c) => c.id === saved.activeId) ? (saved.activeId ?? null) : (conversations[0]?.id ?? null);
        }
      } catch {
        // unreadable: start fresh
      }
    }
    set({ ownerId, conversations, activeId, pendingId: null, draft: "" });
  },

  active(): Conversation | null {
    return state.conversations.find((c) => c.id === state.activeId) ?? null;
  },

  setOpen: (open: boolean) => set({ open }),
  setDraft: (draft: string) => set({ draft }),

  /**
   * Open the floating chat with a question from elsewhere on the page (batch tips, home chips). It starts a
   * new conversation (a new topic); sent at once for buyers, otherwise left in the composer.
   */
  ask(question: string) {
    set({ open: true, activeId: state.pendingId ? state.activeId : null, queued: question, draft: question }, true);
  },
  takeQueued(): string | null {
    const q = state.queued;
    if (q) set({ queued: null });
    return q;
  },

  startNew() {
    set({ activeId: null, draft: "" }, true);
  },

  select(id: string) {
    if (state.conversations.some((c) => c.id === id)) set({ activeId: id }, true);
  },

  remove(id: string) {
    const conversations = state.conversations.filter((c) => c.id !== id);
    set({ conversations, activeId: state.activeId === id ? null : state.activeId }, true);
  },

  /** Append to the active conversation (creating it from the first question). Returns its id. */
  append(message: ChatMessage, conversationId?: string | null): string {
    let id = conversationId ?? state.activeId;
    let conversations = state.conversations;
    if (!id || !conversations.some((c) => c.id === id)) {
      id = newId();
      const title = message.text.length > 48 ? `${message.text.slice(0, 46).trimEnd()}…` : message.text;
      conversations = [{ id, title, updatedAt: message.at, messages: [] }, ...conversations];
    }
    conversations = conversations.map((c) => (c.id === id ? { ...c, updatedAt: message.at, messages: [...c.messages, message] } : c));
    // Most recent first.
    conversations = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);
    set({ conversations, activeId: id }, true);
    return id;
  },

  setPending: (pendingId: string | null) => set({ pendingId }),
};

const getServer = () => initial;

/** Subscribe to Moyna's chat state (server render: the empty initial state). */
export function useMoynaState(): MoynaState {
  return useSyncExternalStore(moynaStore.subscribe, moynaStore.get, getServer);
}
