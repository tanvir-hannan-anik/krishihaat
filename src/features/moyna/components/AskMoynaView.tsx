"use client";

import { Info, MessagesSquare, Plus, ShieldCheck, Snowflake, Sprout, Trash2, Truck, Wheat, X, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Moyna } from "@/components/shared/Moyna";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMoynaActivity } from "../activities";
import { moynaStore } from "../store";
import type { Conversation } from "../types";
import { useMoynaChat } from "../useMoynaChat";
import { FOLLOW_UP_QUESTIONS, MoynaComposer, MoynaSuggestions } from "./MoynaComposer";
import { MoynaCharacter } from "./MoynaCharacter";
import { MoynaThread } from "./MoynaThread";
import { useT } from "@/i18n/t";

/** The four starter cards on an empty chat: a topic, an icon and the question it sends. */
const STARTERS: { icon: LucideIcon; topic: string; question: string }[] = [
  { icon: Sprout, topic: "Find a batch", question: "Which mango batch harvests first?" },
  { icon: Wheat, topic: "Compare", question: "Help me pick rice for biryani" },
  { icon: Truck, topic: "Delivery", question: "What can I get delivered to Dhaka this month?" },
  { icon: Snowflake, topic: "Storage", question: "How do I store lychee so it stays fresh?" },
];

function when(ts: number, t: (s: string) => string, lang: string) {
  const d = new Date(ts);
  const today = new Date();
  const days = Math.round((new Date(today.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86_400_000);
  if (days <= 0) return t("Today");
  if (days === 1) return t("Yesterday");
  return d.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short" });
}

function ConversationList({ conversations, activeId, onPick, onDelete }: { conversations: Conversation[]; activeId: string | null; onPick: (id: string) => void; onDelete: (c: Conversation) => void }) {
  const { t, lang } = useT();
  if (conversations.length === 0) {
    return (
      <div className="mx-3 rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm text-muted-foreground">
        <MessagesSquare className="mx-auto mb-2 size-5 text-paddy-600" />
        {t("Your chats with Moyna will be listed here.")}
      </div>
    );
  }
  return (
    <ul className="space-y-1">
      {conversations.map((c) => (
        <li key={c.id} className="group relative">
          <button
            type="button"
            onClick={() => onPick(c.id)}
            aria-current={c.id === activeId ? "true" : undefined}
            className={cn(
              "flex w-full items-start gap-3 rounded-lg px-3 py-2.5 pr-10 text-left transition-colors",
              c.id === activeId ? "bg-paddy-50 ring-1 ring-paddy-100" : "hover:bg-sunk/70",
            )}
          >
            <MessagesSquare className={cn("mt-0.5 size-4 shrink-0", c.id === activeId ? "text-paddy-700" : "text-muted-foreground")} />
            <span className="min-w-0">
              <span className={cn("block truncate text-ink", c.id === activeId && "font-semibold")}>{c.title}</span>
              <span className="block text-sm text-muted-foreground">{when(c.updatedAt, t, lang)}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(c)}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-khata-50 hover:text-khata-700 focus-visible:opacity-100 max-lg:opacity-100"
            aria-label={t("Delete chat \"{title}\"", { title: c.title })}
          >
            <Trash2 className="size-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * /ask-moyna (kit 05), laid out like a chat app: it fills the screen under the navbar (no site footer),
 * earlier chats on the left, a header bar, the conversation scrolling in the middle and the input pinned
 * at the very bottom. An empty chat shows the animated full-body Moyna and four starter cards.
 */
export function AskMoynaView() {
  const { access, state, messages, pending, send } = useMoynaChat();
  const [deleting, setDeleting] = useState<Conversation | null>(null);
  const [showList, setShowList] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { activity, react } = useMoynaActivity(pending ? "think" : null);
  const { t } = useT();

  // Keep the newest message in view inside the scroll area (the page itself never scrolls here).
  useEffect(() => {
    const el = scrollRef.current;
    if (el && (messages.length || pending)) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, pending]);

  const pick = (q: string) => (access === "buyer" ? void send(q) : moynaStore.setDraft(q));
  const startNew = () => {
    moynaStore.startNew();
    setShowList(false);
  };
  const empty = messages.length === 0 && !pending;

  const sidebar = (
    <>
      <Button className="w-full" size="lg" onClick={startNew}>
        <Plus /> {t("New conversation")}
      </Button>
      <p className="mt-6 mb-2 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{t("Earlier chats")}</p>
      <ConversationList
        conversations={state.conversations}
        activeId={state.activeId}
        onPick={(id) => {
          moynaStore.select(id);
          setShowList(false);
        }}
        onDelete={setDeleting}
      />
    </>
  );

  return (
    <div className="grid h-[calc(100dvh-4rem)] min-h-[480px] overflow-hidden lg:h-[calc(100dvh-72px)] lg:grid-cols-[320px_minmax(0,1fr)]">
      {/* Desktop: earlier chats */}
      <aside className="hidden min-h-0 flex-col border-r border-line bg-white lg:flex" aria-label={t("Your chats")}>
        <div className="kh-thin-scroll min-h-0 flex-1 overflow-y-auto p-5">{sidebar}</div>
        <div className="m-5 mt-0 flex gap-3 rounded-lg bg-paddy-50 p-4 text-sm text-paddy-900">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-paddy-700" />
          <p>{t("Moyna only answers from batches that are open right now, so prices and kilos are always current.")}</p>
        </div>
      </aside>

      <section className="relative flex min-h-0 min-w-0 flex-col bg-[#f3f4ef]" aria-labelledby="ask-title">
        {/* Header bar */}
        <header className="flex items-center gap-3 border-b border-line bg-white px-4 py-3 sm:px-6">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-turmeric-500 ring-2 ring-turmeric-100">
            <Moyna pose="avatar" size={40} />
          </span>
          <div className="min-w-0 flex-1">
            <h1 id="ask-title" className="font-display text-xl leading-tight font-semibold text-ink">
              {t("Ask Moyna")}
            </h1>
            <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground" aria-live="polite">
              <span className={cn("size-2 shrink-0 rounded-full", pending ? "animate-pulse bg-turmeric-500" : "bg-paddy-500")} aria-hidden />
              {pending ? t("Checking the open batches…") : t("AI harvest helper · answers from today's open batches")}
            </p>
          </div>
          <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setShowList((v) => !v)} aria-expanded={showList}>
            <MessagesSquare /> <span className="max-sm:sr-only">{t("Chats")}</span>
            {state.conversations.length > 0 && <span className="text-muted-foreground">{state.conversations.length}</span>}
          </Button>
          {messages.length > 0 && (
            <Button variant="outline" size="sm" onClick={startNew} aria-label={t("New conversation")}>
              <Plus /> <span className="max-sm:sr-only">{t("New")}</span>
            </Button>
          )}
        </header>

        {/* Phones / tablets: the chat list slides over the conversation. */}
        <AnimatePresence>
          {showList && (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute inset-x-0 top-[69px] z-20 max-h-[70%] overflow-y-auto border-b border-line bg-white p-4 shadow-lg lg:hidden"
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="font-semibold text-ink">{t("Your chats")}</p>
                <button type="button" onClick={() => setShowList(false)} className="rounded-md p-1.5 text-muted-foreground hover:bg-sunk" aria-label={t("Close chat list")}>
                  <X className="size-4" />
                </button>
              </div>
              {sidebar}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Conversation: the only part that scrolls */}
        <div ref={scrollRef} className="kh-thin-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
            {empty ? (
              <div className="flex flex-col items-center text-center">
                <button type="button" onPointerEnter={react} onClick={react} className="relative grid place-items-center outline-none" aria-label="Moyna">
                  <span className="absolute bottom-1 size-32 rounded-full bg-[#F4EEDC] ring-4 ring-white sm:size-36" aria-hidden />
                  <span className="relative">
                    <MoynaCharacter activity={activity} size={150} />
                  </span>
                </button>
                <h2 className="mt-3 text-3xl tracking-tight text-ink sm:text-4xl">{t("Hello! I'm Moyna.")}</h2>
                <p className="mt-2 max-w-md text-muted-foreground">
                  {t("Ask me about crops, prices, delivery or storage. I know every batch that is open for pre-order right now.")}
                </p>
                <ul className="mt-7 grid w-full gap-3 text-left sm:grid-cols-2" aria-label={t("Suggested questions")}>
                  {STARTERS.map(({ icon: Icon, topic, question }) => (
                    <li key={question}>
                      <button
                        type="button"
                        onClick={() => pick(t(question))}
                        className="group flex h-full w-full items-start gap-3 rounded-xl border border-line bg-white p-4 transition hover:-translate-y-0.5 hover:border-paddy-300 hover:shadow-md"
                      >
                        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-paddy-50 text-paddy-700 transition-colors group-hover:bg-paddy-700 group-hover:text-white">
                          <Icon className="size-5" />
                        </span>
                        <span>
                          <span className="block text-xs font-semibold tracking-wider text-turmeric-700 uppercase">{t(topic)}</span>
                          <span className="mt-0.5 block text-[15px] text-ink">{t(question)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <MoynaThread messages={messages} pending={pending} />
            )}
          </div>
        </div>

        {/* Input pinned to the bottom of the page */}
        <div className="border-t border-line bg-white/95 backdrop-blur">
          <div className="mx-auto w-full max-w-3xl space-y-2.5 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
            {messages.length > 0 && !pending && access === "buyer" && (
              <div className="kh-no-scrollbar -mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
                <div className="w-max">
                  <MoynaSuggestions questions={FOLLOW_UP_QUESTIONS.map((q) => t(q))} onPick={pick} />
                </div>
              </div>
            )}
            <MoynaComposer access={access} draft={state.draft} pending={pending} onSend={(t) => void send(t)} autoFocus />
            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
              <Info className="size-3.5" /> {t("Moyna is an AI helper. Check the batch page before you pay.")}
            </p>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={t("Delete this chat?")}
        description={deleting ? t("\"{title}\" will be removed from this browser. This can't be undone.", { title: deleting.title }) : ""}
        confirmLabel={t("Delete chat")}
        cancelLabel={t("Keep it")}
        onConfirm={() => {
          if (deleting) moynaStore.remove(deleting.id);
          setDeleting(null);
        }}
      />
    </div>
  );
}
