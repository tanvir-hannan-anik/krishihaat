"use client";

import { Info, MessagesSquare, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { moynaStore } from "../store";
import type { Conversation } from "../types";
import { useMoynaChat } from "../useMoynaChat";
import { FOLLOW_UP_QUESTIONS, MoynaComposer, MoynaSuggestions, STARTER_QUESTIONS } from "./MoynaComposer";
import { MoynaFigure } from "./MoynaFigure";
import { MoynaThread } from "./MoynaThread";

function when(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const days = Math.round((new Date(today.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function ConversationList({ conversations, activeId, onPick, onDelete }: { conversations: Conversation[]; activeId: string | null; onPick: (id: string) => void; onDelete: (c: Conversation) => void }) {
  if (conversations.length === 0) return <p className="px-3 text-sm text-muted-foreground">Your chats with Moyna will be listed here.</p>;
  return (
    <ul className="space-y-1">
      {conversations.map((c) => (
        <li key={c.id} className="group relative">
          <button
            type="button"
            onClick={() => onPick(c.id)}
            aria-current={c.id === activeId ? "true" : undefined}
            className={cn("w-full rounded-lg px-3 py-2.5 pr-10 text-left transition-colors", c.id === activeId ? "bg-paddy-50" : "hover:bg-sunk/70")}
          >
            <span className={cn("block truncate text-ink", c.id === activeId && "font-semibold")}>{c.title}</span>
            <span className="block text-sm text-muted-foreground">{when(c.updatedAt)}</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(c)}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-khata-50 hover:text-khata-700 focus-visible:opacity-100"
            aria-label={`Delete chat "${c.title}"`}
          >
            <Trash2 className="size-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** /ask-moyna (kit 05): earlier chats on the left, the conversation on the right, the composer pinned below. */
export function AskMoynaView() {
  const { access, state, messages, pending, pose, send } = useMoynaChat();
  const [deleting, setDeleting] = useState<Conversation | null>(null);
  const [showList, setShowList] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length || pending) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, pending]);

  const pick = (q: string) => (access === "buyer" ? void send(q) : moynaStore.setDraft(q));
  const sidebar = (
    <>
      <Button className="w-full" size="lg" onClick={() => { moynaStore.startNew(); setShowList(false); }}>
        <Plus /> New conversation
      </Button>
      <p className="mt-6 mb-2 px-3 text-sm font-semibold text-muted-foreground">Earlier</p>
      <ConversationList
        conversations={state.conversations}
        activeId={state.activeId}
        onPick={(id) => { moynaStore.select(id); setShowList(false); }}
        onDelete={setDeleting}
      />
    </>
  );

  return (
    <div className="grid flex-1 lg:grid-cols-[340px_minmax(0,1fr)]">
      <aside className="hidden border-r border-line bg-white lg:flex lg:flex-col" aria-label="Your chats">
        <div className="kh-thin-scroll flex-1 overflow-y-auto p-6 pb-4">{sidebar}</div>
        <div className="m-6 mt-0 flex gap-3 rounded-lg bg-sunk/70 p-4 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>Moyna only answers from batches that are open right now, so prices and kilos are always current.</p>
        </div>
      </aside>

      <section className="flex min-h-[calc(100dvh-4.5rem)] min-w-0 flex-col bg-[#f3f4ef]" aria-labelledby="ask-title">
        {/* Phones / tablets: the chat list folds into a toggle. */}
        <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-3 lg:hidden">
          <Button variant="outline" size="sm" onClick={() => setShowList((v) => !v)} aria-expanded={showList}>
            <MessagesSquare /> Your chats {state.conversations.length > 0 && `(${state.conversations.length})`}
          </Button>
          <Button size="sm" onClick={() => moynaStore.startNew()}>
            <Plus /> New
          </Button>
        </div>
        {showList && <div className="border-b border-line bg-white p-4 lg:hidden">{sidebar}</div>}

        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-8 sm:px-6">
          <header className="flex flex-col items-center text-center">
            <MoynaFigure pose={pose} size={messages.length ? 72 : 120} />
            <h1 id="ask-title" className="mt-2 text-4xl tracking-tight text-ink">
              Ask Moyna
            </h1>
            <p className="mt-2 text-muted-foreground">Crops, prices, delivery and storage. Moyna knows every open batch.</p>
          </header>

          <div className="flex-1 py-8">
            {messages.length === 0 && !pending ? (
              <div className="mx-auto max-w-md">
                <MoynaSuggestions layout="stack" questions={STARTER_QUESTIONS} onPick={pick} />
              </div>
            ) : (
              <MoynaThread messages={messages} pending={pending} />
            )}
            <div ref={endRef} />
          </div>

          <div className="sticky bottom-0 -mx-4 space-y-3 bg-[#f3f4ef]/95 px-4 pt-3 pb-4 backdrop-blur sm:-mx-6 sm:px-6">
            {messages.length > 0 && !pending && access === "buyer" && <MoynaSuggestions questions={FOLLOW_UP_QUESTIONS} onPick={pick} />}
            <MoynaComposer access={access} draft={state.draft} pending={pending} onSend={(t) => void send(t)} autoFocus />
            <p className="text-sm text-muted-foreground">Moyna is an AI helper. Check the batch page before you pay.</p>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this chat?"
        description={deleting ? `"${deleting.title}" will be removed from this browser. This can't be undone.` : ""}
        confirmLabel="Delete chat"
        cancelLabel="Keep it"
        onConfirm={() => {
          if (deleting) moynaStore.remove(deleting.id);
          setDeleting(null);
        }}
      />
    </div>
  );
}
