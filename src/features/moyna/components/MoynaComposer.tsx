"use client";

import { LogIn, SendHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { moynaStore } from "../store";
import { MOYNA_LIMITS, type MoynaAccess } from "../useMoynaChat";
import { useT } from "@/i18n/t";

/** Questions a buyer can start with (kit 01b / 05). */
export const STARTER_QUESTIONS = [
  "Which mango batch harvests first?",
  "Help me pick rice for biryani",
  "What can I get delivered to Dhaka this month?",
];
export const FOLLOW_UP_QUESTIONS = ["Which batches harvest next month?", "Best honey under ৳1,000/kg?", "How do I store lychee?"];

/** Suggestion buttons: stacked (panel welcome) or chips (under the thread). */
export function MoynaSuggestions({
  questions,
  onPick,
  layout = "chips",
  disabled,
}: {
  questions: string[];
  onPick: (q: string) => void;
  layout?: "stack" | "chips";
  disabled?: boolean;
}) {
  const { t } = useT();
  return (
    <ul className={layout === "stack" ? "space-y-2" : "flex flex-wrap gap-2"} aria-label={t("Suggested questions")}>
      {questions.map((q) => (
        <li key={q}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPick(q)}
            className={cn(
              "border border-line bg-white text-left text-ink transition-colors hover:border-paddy-300 hover:bg-paddy-50 disabled:opacity-50",
              layout === "stack" ? "w-full rounded-lg px-4 py-3 text-[15px]" : "rounded-full px-4 py-2 text-sm",
            )}
          >
            {q}
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * Where the buyer types. Enter sends, Shift+Enter adds a line. Guests see a log-in prompt (the server answers
 * buyers only), operators and admins a short note: the same rule as the API, shown before anyone types.
 */
export function MoynaComposer({
  access,
  draft,
  pending,
  onSend,
  placeholder,
  autoFocus,
  size = "md",
}: {
  access: MoynaAccess;
  draft: string;
  pending: boolean;
  onSend: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  size?: "sm" | "md";
}) {
  const pathname = usePathname();
  const ref = useRef<HTMLTextAreaElement>(null);
  const { t } = useT();

  // Grow with the text, up to about five lines.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [draft]);

  useEffect(() => {
    if (autoFocus && access === "buyer") ref.current?.focus({ preventScroll: true });
  }, [autoFocus, access]);

  if (access === "guest") {
    return (
      <div className="rounded-lg border border-paddy-200 bg-paddy-50 p-4">
        <p className="font-semibold text-ink">{t("Log in as a buyer to ask Moyna")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t("She answers from the batches that are open right now, so prices and kilos are always current.")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href={`/login?redirect=${encodeURIComponent(pathname || "/ask-moyna")}`}>
              <LogIn /> {t("Log in")}
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/register">{t("Create account")}</Link>
          </Button>
        </div>
      </div>
    );
  }
  if (access === "other-role") {
    return (
      <div className="rounded-lg border border-line bg-sunk/60 p-4 text-sm text-muted-foreground">
        {t("Moyna helps buyers choose a batch. Operator and admin accounts can't chat with her; log in with a buyer account to try it.")}
      </div>
    );
  }

  const text = draft.trim();
  const canSend = access === "buyer" && !pending && text.length >= MOYNA_LIMITS.min;
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (canSend) onSend(text);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <form onSubmit={submit}>
      <div
        className={cn(
          "flex items-end gap-2 rounded-lg border-2 border-paddy-200 bg-white transition-colors focus-within:border-paddy-500",
          size === "sm" ? "p-1.5 pl-3" : "p-2 pl-4",
        )}
      >
        <label htmlFor={`moyna-input-${size}`} className="sr-only">
          {t("Your question for Moyna")}
        </label>
        <textarea
          id={`moyna-input-${size}`}
          ref={ref}
          rows={1}
          value={draft}
          maxLength={MOYNA_LIMITS.max}
          onChange={(e) => moynaStore.setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t(placeholder ?? "Ask about a crop, a batch, a price or delivery…")}
          disabled={access !== "buyer"}
          className={cn(
            "max-h-[140px] min-w-0 flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-muted-foreground/80",
            size === "sm" ? "py-2 text-[15px]" : "py-2.5",
          )}
        />
        <Button type="submit" size="icon" disabled={!canSend} aria-label={t("Send question")} className={size === "sm" ? "size-10" : "size-11"}>
          <SendHorizontal />
        </Button>
      </div>
      {draft.length > MOYNA_LIMITS.max - 60 && (
        <p className="mt-1 text-right text-xs text-muted-foreground">
          {draft.length}/{MOYNA_LIMITS.max}
        </p>
      )}
    </form>
  );
}
