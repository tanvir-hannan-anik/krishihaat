"use client";

import { ArrowLeft, Maximize2, SquarePen, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Moyna } from "@/components/shared/Moyna";
import { cn } from "@/lib/utils";
import { useMoynaActivity } from "../activities";
import { moynaStore } from "../store";
import { useMoynaChat } from "../useMoynaChat";
import { FOLLOW_UP_QUESTIONS, MoynaComposer, MoynaSuggestions, STARTER_QUESTIONS } from "./MoynaComposer";
import { MoynaCharacter } from "./MoynaCharacter";
import { MoynaFigure } from "./MoynaFigure";
import { MoynaThread } from "./MoynaThread";
import { useT } from "@/i18n/t";

/** Pages where the floating helper would get in the way (or is already the whole page). */
const HIDDEN_ON = [/^\/ask-moyna/, /^\/login/, /^\/register/, /^\/dashboard\/(operator|admin)/, /^\/payment\//];
const GREETING_KEY = "kh-moyna-greeted";

/**
 * Moyna in the bottom-right corner: her full body standing on a cream disc (kit rule: always a solid disc
 * behind her), never still: she dances, sings, puts on sunglasses, boxes, sulks, sleeps and wakes up
 * (see activities.ts). Hovering pokes her; she listens while the chat is open and thinks while it waits.
 * New visitors get a speech bubble once per session. Clicking opens the chat panel (full screen on phones). Same
 * conversation as /ask-moyna. Hidden for operators and admins: the AI answers buyers only.
 */
export function MoynaLauncher() {
  const pathname = usePathname() ?? "/";
  const chat = useMoynaChat();
  const { access, state, messages, pending, send } = chat;
  const { t } = useT();
  const open = state.open;
  const [greeting, setGreeting] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const { activity, react } = useMoynaActivity(open ? (pending ? "think" : "listen") : pending ? "think" : null);

  const hidden = HIDDEN_ON.some((re) => re.test(pathname)) || access === "other-role";

  // Greet once per browser session, a few seconds after the first page view.
  useEffect(() => {
    if (hidden || open) return;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(GREETING_KEY) === "1";
    } catch {
      seen = true;
    }
    if (seen) return;
    const show = window.setTimeout(() => setGreeting(true), 3500);
    const hide = window.setTimeout(() => dismissGreeting(), 16000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [hidden, open]);

  function dismissGreeting() {
    setGreeting(false);
    try {
      window.sessionStorage.setItem(GREETING_KEY, "1");
    } catch {
      // ignore
    }
  }

  // A question queued from elsewhere on the page (batch tips, home chips): send it for buyers.
  useEffect(() => {
    if (!state.queued || access === "loading") return;
    const q = moynaStore.takeQueued();
    if (q && access === "buyer") void send(q);
  }, [state.queued, access, send]);

  // Keep the newest message in view.
  useEffect(() => {
    if (!open || messages.length === 0) return; // the welcome screen starts at the top
    const el = bodyRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [open, messages.length, pending]);

  // Escape closes; on phones the panel is full screen, so the page behind stops scrolling.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && moynaStore.setOpen(false);
    window.addEventListener("keydown", onKey);
    const small = window.matchMedia("(max-width: 639px)").matches;
    if (small) document.documentElement.classList.add("overflow-hidden");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("overflow-hidden");
    };
  }, [open]);

  // Close the panel when the buyer follows a link to another page.
  useEffect(() => {
    moynaStore.setOpen(false);
  }, [pathname]);

  if (hidden) return null;

  const raiseForReserveBar = /^\/batches\/[^/]+/.test(pathname); // the phone "Reserve" bar sits at the bottom there
  const toggle = () => {
    dismissGreeting();
    moynaStore.setOpen(!open);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            key="panel"
            role="dialog"
            aria-label={t("Chat with Moyna")}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            style={{ transformOrigin: "100% 100%" }}
            className={cn(
              "fixed z-50 flex flex-col overflow-hidden bg-[#f6f7f2] shadow-2xl",
              "inset-0 sm:inset-auto sm:right-6 sm:w-[400px] sm:rounded-xl sm:border sm:border-line",
              raiseForReserveBar
                ? "sm:bottom-[236px] sm:h-[min(620px,calc(100dvh-17rem))] lg:bottom-[164px] lg:h-[min(620px,calc(100dvh-12rem))]"
                : "sm:bottom-[164px] sm:h-[min(620px,calc(100dvh-12rem))]",
            )}
          >
            <header className="flex items-center gap-3 bg-paddy-800 px-4 py-3 text-white">
              <button type="button" onClick={() => moynaStore.setOpen(false)} className="-ml-1 rounded-md p-1.5 hover:bg-white/10 sm:hidden" aria-label={t("Close chat")}>
                <ArrowLeft className="size-5" />
              </button>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-turmeric-500">
                <Moyna pose="avatar" size={40} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg leading-tight font-semibold">Moyna</p>
                <p className="truncate text-sm text-white/75" aria-live="polite">
                  {pending ? t("Checking the open batches…") : t("Usually answers in a few seconds")}
                </p>
              </div>
              {messages.length > 0 && (
                <button type="button" onClick={() => moynaStore.startNew()} className="rounded-md p-2 hover:bg-white/10" aria-label={t("New conversation")} title={t("New conversation")}>
                  <SquarePen className="size-[18px]" />
                </button>
              )}
              <Link href="/ask-moyna" className="hidden rounded-md p-2 hover:bg-white/10 sm:block" aria-label={t("Open Ask Moyna full page")} title={t("Open full page")}>
                <Maximize2 className="size-[18px]" />
              </Link>
              <button type="button" onClick={() => moynaStore.setOpen(false)} className="hidden rounded-md p-2 hover:bg-white/10 sm:block" aria-label={t("Close chat")}>
                <X className="size-5" />
              </button>
            </header>

            <div ref={bodyRef} className="kh-thin-scroll flex-1 overflow-y-auto overscroll-contain px-4 py-5">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center text-center">
                  <MoynaFigure pose={pending ? "think" : "hello"} size={104} />
                  <h2 className="mt-3 text-2xl text-ink">{t("Hello! I'm Moyna.")}</h2>
                  <p className="mt-1 max-w-xs text-[15px] text-muted-foreground">
                    {t("I can find a batch, compare prices, or tell you how to store what you bought.")}
                  </p>
                  <div className="mt-5 w-full text-left">
                    <MoynaSuggestions
                      layout="stack"
                      questions={STARTER_QUESTIONS.map((q) => t(q))}
                      disabled={pending}
                      onPick={(q) => (access === "buyer" ? void send(q) : moynaStore.setDraft(q))}
                    />
                  </div>
                </div>
              ) : (
                <MoynaThread messages={messages} pending={pending} compact onNavigate={() => moynaStore.setOpen(false)} />
              )}
            </div>

            <footer className="space-y-2 border-t border-line bg-white px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {messages.length > 0 && !pending && access === "buyer" && (
                <div className="kh-no-scrollbar -mx-3 overflow-x-auto px-3">
                  <div className="w-max">
                    <MoynaSuggestions questions={FOLLOW_UP_QUESTIONS} onPick={(q) => void send(q)} />
                  </div>
                </div>
              )}
              <MoynaComposer access={access} draft={state.draft} pending={pending} onSend={(t) => void send(t)} placeholder="Type a question…" autoFocus size="sm" />
              <p className="text-center text-xs text-muted-foreground">Moyna is an AI helper. Check the batch page before you pay.</p>
            </footer>
          </motion.section>
        )}
      </AnimatePresence>

      <div
        className={cn(
          "fixed right-4 z-50 sm:right-6",
          raiseForReserveBar ? "bottom-24 lg:bottom-6" : "bottom-5 sm:bottom-6",
          open && "max-sm:hidden",
        )}
      >
        <AnimatePresence>
          {greeting && !open && (
            <motion.div
              key="greeting"
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              style={{ transformOrigin: "100% 100%" }}
              className="absolute right-0 bottom-[136px] w-[min(280px,calc(100vw-2rem))]"
            >
              <div className="relative rounded-xl border border-line bg-white p-4 pr-9 shadow-xl">
                <button type="button" onClick={dismissGreeting} className="absolute top-2 right-2 rounded p-1 text-muted-foreground hover:bg-sunk" aria-label="Dismiss">
                  <X className="size-4" />
                </button>
                <p className="font-semibold text-ink">Hi, I&apos;m Moyna!</p>
                <p className="mt-1 text-sm text-muted-foreground">Not sure which harvest to pre-order? Ask me about crops, prices or delivery.</p>
                <button type="button" onClick={toggle} className="mt-2 text-sm font-semibold text-paddy-700 hover:underline">
                  Ask Moyna
                </button>
                <span className="absolute -bottom-2 right-10 size-4 rotate-45 border-r border-b border-line bg-white" aria-hidden />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => {
            react();
            toggle();
          }}
          onPointerEnter={react}
          aria-label={open ? t("Close chat with Moyna") : t("Chat with Moyna, our harvest helper")}
          aria-expanded={open}
          data-moyna-activity={activity}
          whileTap={{ scale: 0.95 }}
          className="group relative block h-[124px] w-[112px] outline-none"
        >
          {/* The solid disc she stands on. */}
          <span
            className={cn(
              "absolute right-1 bottom-0 size-[92px] rounded-full shadow-[0_10px_30px_-8px_rgba(14,36,24,0.55)] ring-4 ring-white transition-colors group-focus-visible:ring-paddy-500",
              open ? "bg-paddy-100" : "bg-[#F4EEDC]",
            )}
            aria-hidden
          >
            {!open && !greeting && messages.length === 0 && (
              <span className="absolute inset-0 animate-ping rounded-full bg-turmeric-300/50 [animation-duration:2.6s]" />
            )}
          </span>
          <span className="pointer-events-none absolute right-[-4px] bottom-[2px]" aria-hidden>
            <MoynaCharacter activity={activity} size={116} />
          </span>
          <AnimatePresence>
            {open && (
              <motion.span
                key="x"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 90 }}
                className="absolute top-6 left-0 grid size-8 place-items-center rounded-full bg-paddy-800 text-white ring-2 ring-white"
                aria-hidden
              >
                <X className="size-4" />
              </motion.span>
            )}
          </AnimatePresence>
          {!open && pending && (
            <span className="absolute top-6 left-1 grid size-5 place-items-center rounded-full bg-paddy-700 ring-2 ring-white" aria-hidden>
              <span className="size-2 animate-pulse rounded-full bg-white" />
            </span>
          )}
        </motion.button>
      </div>
    </>
  );
}
