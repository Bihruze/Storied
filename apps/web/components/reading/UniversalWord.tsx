"use client";

import { useRef } from "react";
import { useTranslationPopover } from "@/lib/store/translationPopover";

/**
 * Wraps a single word with a hover-AND-click handler that opens the global
 * translation popover. Used by `ClickableText` for every non-glossed word
 * in the chapter.
 *
 * Hover behaviour: 350 ms after the cursor lands on the word, the popover
 * opens automatically. Leaving the word before the timer fires cancels the
 * lookup. Cache + inflight dedup in `translation.ts` keep this rate-safe
 * even when the cursor brushes a whole sentence.
 *
 * Click / Enter / Space still trigger the popover immediately for touch
 * devices, keyboard users, or anyone who wants to skip the dwell.
 *
 * Punctuation is preserved as part of the rendered word but stripped from
 * the lookup key. Words shorter than 2 letters render as plain text.
 */
const HOVER_DWELL_MS = 350;

export function UniversalWord({ word, chapterId }: { word: string; chapterId?: string }) {
  const show = useTranslationPopover((s) => s.show);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Strip surrounding punctuation for the lookup; preserve display word.
  const clean = word.replace(/^[^\p{L}]+|[^\p{L}'-]+$/gu, "");
  if (!clean || clean.length < 2) {
    return <span>{word}</span>;
  }

  const trigger = (target: HTMLElement) => {
    show(clean, target.getBoundingClientRect(), chapterId ?? null);
  };

  const startHover = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (timer.current) clearTimeout(timer.current);
    const target = e.currentTarget;
    timer.current = setTimeout(() => trigger(target), HOVER_DWELL_MS);
  };

  const cancelHover = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };

  return (
    <span
      role="button"
      tabIndex={0}
      onMouseEnter={startHover}
      onMouseLeave={cancelHover}
      onClick={(e) => {
        cancelHover();
        e.stopPropagation();
        trigger(e.currentTarget);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger(e.currentTarget);
        }
      }}
      className="cursor-pointer rounded-sm transition-colors hover:bg-primary-container/30 focus:bg-primary-container/40 focus:outline-none"
    >
      {word}
    </span>
  );
}
