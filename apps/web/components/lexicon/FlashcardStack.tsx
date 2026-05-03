"use client";

import { useEffect } from "react";
import type { VocabEntry } from "@/lib/store/vocab";
import { cn } from "@/lib/utils";

interface FlashcardStackProps {
  cards: VocabEntry[];
  currentIndex: number;
  flipped: boolean;
  onFlip: () => void;
}

export function FlashcardStack({
  cards,
  currentIndex,
  flipped,
  onFlip,
}: FlashcardStackProps) {
  // Space toggles flip; ignored if focus is in an input/textarea
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      e.preventDefault();
      onFlip();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onFlip]);

  const current = cards[currentIndex];
  const next1 = cards[currentIndex + 1];
  const next2 = cards[currentIndex + 2];

  if (!current) return null;

  return (
    <div className="relative h-[480px] w-full max-w-xl">
      {next2 && (
        <div className="absolute inset-x-6 top-6 h-full -rotate-2 rounded-xl border border-outline-variant bg-surface-container-low opacity-30 shadow-soft" />
      )}
      {next1 && (
        <div className="absolute inset-x-3 top-3 h-full rotate-1 rounded-xl border border-outline-variant bg-surface-container-low opacity-60 shadow-soft" />
      )}

      <FlashcardFace card={current} flipped={flipped} onFlip={onFlip} />
    </div>
  );
}

function FlashcardFace({
  card,
  flipped,
  onFlip,
}: {
  card: VocabEntry;
  flipped: boolean;
  onFlip: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onFlip}
      className="group relative h-full w-full cursor-pointer rounded-xl border border-outline-variant bg-surface-container-lowest shadow-soft-lg transition-transform active:scale-[0.99]"
      style={{ perspective: "1500px" }}
      aria-label={flipped ? "Hide definition" : "Reveal definition"}
      aria-pressed={flipped}
    >
      {/* corner ornament */}
      <span className="pointer-events-none absolute left-6 top-6 font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/60">
        {card.pos}
      </span>
      <span className="pointer-events-none absolute right-6 top-6 font-technical text-[10px] uppercase tracking-widest text-on-surface-variant/60">
        Lexicon
      </span>

      {/* Visually-hidden status region announces the back-face content when
          the card flips, so screen-reader users get the definition spoken
          on flip without losing focus on the toggle button. */}
      <span className="sr-only" role="status" aria-live="polite">
        {flipped ? `${card.translation} — ${card.example}` : ""}
      </span>

      <div
        className={cn(
          "relative h-full w-full transition-transform duration-700 ease-out [transform-style:preserve-3d] motion-reduce:duration-0",
          flipped && "[transform:rotateY(180deg)]"
        )}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Front face */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center p-xl [backface-visibility:hidden]"
          style={{ backfaceVisibility: "hidden" }}
        >
          <h2 className="mb-3 text-center font-h1 text-[56px] leading-tight tracking-tight text-on-surface">
            {card.word}
          </h2>
          <span className="mb-lg font-technical text-base italic text-on-surface-variant">
            {card.ipa}
          </span>
          <div className="mx-auto max-w-md border-t border-outline-variant pt-md">
            <p className="text-center font-reading-body text-base italic text-on-surface-variant">
              “{card.example}”
            </p>
          </div>
          <span className="mt-auto flex items-center gap-1.5 font-caption text-caption text-on-surface-variant/70 transition-colors group-hover:text-primary">
            Click or press <kbd className="rounded bg-surface-container px-1 font-technical">Space</kbd> to reveal
          </span>
        </div>

        {/* Back face */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center p-xl [backface-visibility:hidden] [transform:rotateY(180deg)]"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <span className="mb-2 font-ui-label text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
            Turkish
          </span>
          <h2
            lang="tr"
            className="mb-lg text-center font-h2 text-[40px] leading-tight tracking-tight text-primary"
          >
            {card.translation}
          </h2>
          <div className="mx-auto max-w-md border-t border-outline-variant pt-md">
            <p className="mb-2 text-center font-reading-body text-base italic text-on-surface-variant">
              “{card.example}”
            </p>
            <p className="text-center font-technical text-caption text-on-surface-variant/70">
              {card.word} · {card.ipa}
            </p>
          </div>
          <span className="mt-auto font-caption text-caption italic text-on-surface-variant/70">
            How well did you remember?
          </span>
        </div>
      </div>
    </button>
  );
}
