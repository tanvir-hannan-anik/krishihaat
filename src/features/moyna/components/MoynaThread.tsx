"use client";

import { motion } from "motion/react";
import { Moyna } from "@/components/shared/Moyna";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "../types";
import { MoynaBatchCard } from "./MoynaBatchCard";
import { TypingDots } from "./MoynaFigure";
import { MoynaText } from "./MoynaText";
import { T } from "@/i18n/t";

const enter = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25 } };

/** The conversation: buyer bubbles right (paddy), Moyna left with her avatar, batch cards, notices, "checking…". */
export function MoynaThread({
  messages,
  pending,
  compact,
  onNavigate,
}: {
  messages: ChatMessage[];
  pending: boolean;
  compact?: boolean;
  /** Called when a batch link is followed (the floating panel closes itself). */
  onNavigate?: () => void;
}) {
  const avatar = compact ? 32 : 40;
  return (
    <ol className={cn("flex flex-col", compact ? "gap-4" : "gap-6")} aria-live="polite" aria-relevant="additions">
      {messages.map((m) =>
        m.role === "user" ? (
          <motion.li key={m.id} {...enter} className="flex justify-end">
            <p
              className={cn(
                "max-w-[85%] rounded-lg bg-paddy-800 text-white whitespace-pre-wrap break-words",
                compact ? "px-3.5 py-2.5 text-[15px]" : "px-4 py-3",
              )}
            >
              <span className="sr-only"><T>{"You: "}</T></span>
              {m.text}
            </p>
          </motion.li>
        ) : m.error ? (
          <motion.li key={m.id} {...enter} className="flex items-start gap-3" role="alert">
            <Moyna pose={m.error.kind === "limit" || m.error.kind === "unavailable" ? "sleep" : "sorry"} size={avatar} />
            <div className={cn("max-w-[85%] rounded-lg border border-khata-100 bg-khata-50", compact ? "px-3.5 py-2.5" : "px-5 py-3.5")}>
              <p className="font-semibold text-khata-800"><T>{m.error.title}</T></p>
              <p className="mt-0.5 text-sm text-khata-700"><T>{m.error.detail}</T></p>
            </div>
          </motion.li>
        ) : (
          <motion.li key={m.id} {...enter} className="flex items-start gap-3">
            <Moyna pose="avatar" size={avatar} />
            <div
              className={cn(
                "min-w-0 max-w-[88%] rounded-lg border border-line bg-white text-ink/90 shadow-xs",
                compact ? "px-3.5 py-3 text-[15px]" : "px-5 py-4",
              )}
            >
              <span className="sr-only">Moyna: </span>
              <MoynaText text={m.text} />
              {m.batches && m.batches.length > 0 && (
                <ul className="mt-3 space-y-2" aria-label="Batches Moyna suggests / ময়নার পরামর্শ">
                  {m.batches.map((b) => (
                    <li key={b._id}>
                      <MoynaBatchCard batch={b} compact={compact} onOpen={onNavigate} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.li>
        ),
      )}
      {pending && (
        <motion.li {...enter} className="flex items-center gap-3" role="status">
          <Moyna pose="avatar" size={avatar} />
          <div className="flex items-center gap-3 rounded-lg border border-line bg-white px-4 py-3">
            <TypingDots />
            <span className="text-sm text-muted-foreground"><T>Moyna is checking the open batches…</T></span>
          </div>
        </motion.li>
      )}
    </ol>
  );
}
