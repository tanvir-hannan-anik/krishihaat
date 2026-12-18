"use client";

import { useCallback, useEffect } from "react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { ApiError, apiPost } from "@/lib/api/http";
import { moynaStore, newId, useMoynaState } from "./store";
import type { AssistantReply, ChatMessage, MoynaErrorKind, MoynaPose } from "./types";

/** Server limits (POST /ai/assistant): message 2–500 chars, ≤ 8 history turns of ≤ 1500 chars. */
export const MOYNA_LIMITS = { min: 2, max: 500, historyTurns: 8, historyText: 1500 } as const;

/** Who may chat: the server answers buyers only (role "user"). */
export type MoynaAccess = "loading" | "guest" | "buyer" | "other-role";

function errorFor(err: unknown): { kind: MoynaErrorKind; title: string; detail: string } {
  if (err instanceof ApiError) {
    if (err.status === 429) {
      return { kind: "limit", title: "Moyna couldn't answer just now. The free AI limit was reached.", detail: "Try again in a minute. Your question is kept below." };
    }
    if (err.status === 503) {
      return { kind: "unavailable", title: "Moyna is resting right now.", detail: "The AI helper is not available at the moment. Your question is kept below; try again shortly." };
    }
    if (err.status === 401) return { kind: "session", title: "Your session ended.", detail: "Log in again and ask once more." };
    if (err.status === 403) return { kind: "forbidden", title: "Moyna answers buyers' questions.", detail: "Log in with a buyer account to chat with her." };
    if (err.status === 400) return { kind: "other", title: "Moyna couldn't read that question.", detail: err.message };
    if (err.status === 0) return { kind: "network", title: "Can't reach KrishiHaat right now.", detail: "Check your connection. Your question is kept below." };
  }
  return { kind: "other", title: "Moyna couldn't answer that one.", detail: "Something went wrong on our side. Your question is kept below." };
}

/** The pose that matches what Moyna is doing (UI kit: each pose has one job). */
export function poseFor(messages: ChatMessage[], pending: boolean): MoynaPose {
  if (pending) return "think";
  const last = messages.at(-1);
  if (!last) return "hello";
  if (last.error) return last.error.kind === "limit" || last.error.kind === "unavailable" ? "sleep" : "sorry";
  return last.role === "model" ? "talk" : "think";
}

/**
 * The chat engine both views use. Binds the store to the signed-in account, sends questions with the last
 * turns as history, and turns server errors into friendly notices (never the provider's error text).
 */
export function useMoynaChat() {
  const { user, role, isPending } = useCurrentUser();
  const s = useMoynaState();
  const ownerId = user?.id ?? null;

  useEffect(() => {
    if (!isPending) moynaStore.bindOwner(ownerId);
  }, [ownerId, isPending]);

  const access: MoynaAccess = isPending ? "loading" : !user ? "guest" : role === "user" ? "buyer" : "other-role";
  const active = s.conversations.find((c) => c.id === s.activeId) ?? null;
  const messages = active?.messages ?? [];
  const pending = Boolean(s.pendingId) && s.pendingId === (active?.id ?? null);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, MOYNA_LIMITS.max);
      if (text.length < MOYNA_LIMITS.min || moynaStore.get().pendingId) return false;

      const before = moynaStore.active()?.messages ?? [];
      const history = before
        .filter((m) => !m.error && m.text)
        .slice(-MOYNA_LIMITS.historyTurns)
        .map((m) => ({ role: m.role, text: m.text.slice(0, MOYNA_LIMITS.historyText) }));

      const conversationId = moynaStore.append({ id: newId(), role: "user", text, at: Date.now() });
      moynaStore.setDraft("");
      moynaStore.setPending(conversationId);
      try {
        const { data } = await apiPost<AssistantReply>("/ai/assistant", { message: text, ...(history.length ? { history } : {}) });
        moynaStore.append({ id: newId(), role: "model", text: data.reply, batches: data.batches ?? [], at: Date.now() }, conversationId);
        return true;
      } catch (err) {
        moynaStore.append({ id: newId(), role: "model", text: "", error: errorFor(err), at: Date.now() }, conversationId);
        if (!moynaStore.get().draft) moynaStore.setDraft(text); // "Your question is kept below"
        return false;
      } finally {
        moynaStore.setPending(null);
      }
    },
    [],
  );

  return {
    access,
    state: s,
    active,
    messages,
    pending,
    pose: poseFor(messages, pending),
    send,
  };
}
