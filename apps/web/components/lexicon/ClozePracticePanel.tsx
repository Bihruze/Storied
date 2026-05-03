"use client";

import { useMemo, useRef, useState } from "react";
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { VocabEntry } from "@/lib/store/vocab";
import { cn } from "@/lib/utils";

interface ClozePracticePanelProps {
  cards: VocabEntry[];
  currentIndex: number;
  onCorrect: () => void;
  onWrong: () => void;
}

function buildCloze(card: VocabEntry): { before: string; after: string; answer: string } | null {
  const example = card.example?.trim();
  if (!example) return null;
  const word = card.word.trim();
  if (!word) return null;
  // Try a case-insensitive match within the example. Tolerate punctuation
  // immediately after the word (commas, periods).
  const re = new RegExp(`\\b(${escapeReg(word)})\\b`, "i");
  const m = re.exec(example);
  if (!m) {
    // Word not in the example sentence — fall back to no cloze
    return null;
  }
  return {
    before: example.slice(0, m.index),
    after: example.slice(m.index + m[0].length),
    answer: word,
  };
}

function escapeReg(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function ClozePracticePanel({
  cards,
  currentIndex,
  onCorrect,
  onWrong,
}: ClozePracticePanelProps) {
  const card = cards[currentIndex];
  const cloze = useMemo(() => (card ? buildCloze(card) : null), [card]);

  // State resets implicitly because Lexicon mounts a fresh ClozePracticePanel
  // per card via `key={currentIndex}`. Initial values mirror that "blank" state.
  const [guess, setGuess] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  if (!card) return null;

  const handleSubmit = () => {
    if (!cloze || submitted) return;
    const ok = guess.trim().toLowerCase() === cloze.answer.toLowerCase();
    setIsCorrect(ok);
    setSubmitted(true);
  };

  const handleNext = () => {
    if (isCorrect) onCorrect();
    else onWrong();
  };

  return (
    <div className="w-full max-w-xl rounded-xl border border-outline-variant bg-surface-container-lowest p-xl shadow-soft-lg">
      <div className="mb-md flex items-center justify-between">
        <span className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
          Fill in the blank
        </span>
        <span className="font-technical text-caption text-on-surface-variant">
          Translation: <strong className="text-primary">{card.translation}</strong>
        </span>
      </div>

      {cloze ? (
        <p className="mb-lg font-reading-body text-xl italic leading-relaxed text-on-surface">
          “{cloze.before}
          {!submitted ? (
            <input
              ref={inputRef}
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSubmit();
              }}
              placeholder="?"
              className="mx-1 inline-block w-32 rounded-md border-2 border-primary bg-primary-container/15 px-2 py-0.5 text-center font-h2 not-italic text-primary outline-none focus:bg-primary-container/30"
              aria-label="Your answer"
            />
          ) : (
            <span
              className={cn(
                "mx-1 inline-block rounded-md px-2 py-0.5 font-h2 not-italic",
                isCorrect
                  ? "bg-tertiary-container/40 text-tertiary"
                  : "bg-error-container/40 text-error",
              )}
            >
              {cloze.answer}
            </span>
          )}
          {cloze.after}”
        </p>
      ) : (
        <p className="mb-lg font-reading-body text-base italic text-on-surface-variant">
          No cloze sentence available for this card. Skip ahead.
        </p>
      )}

      {submitted && (
        <div
          className={cn(
            "mb-md flex items-center gap-2 rounded-md border p-md",
            isCorrect
              ? "border-tertiary/40 bg-tertiary-container/20 text-tertiary"
              : "border-error/40 bg-error-container/20 text-error",
          )}
        >
          {isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
          <span className="font-ui-label text-ui-label font-semibold">
            {isCorrect ? "Got it." : `Expected "${cloze?.answer ?? card.word}".`}
          </span>
          {!isCorrect && guess.trim() && (
            <span className="ml-auto font-caption text-caption italic">
              You wrote: {guess.trim()}
            </span>
          )}
        </div>
      )}

      <div className="flex items-center gap-2">
        {!submitted ? (
          <Button
            variant="primary"
            size="md"
            onClick={handleSubmit}
            disabled={!guess.trim() || !cloze}
          >
            <ArrowRight size={14} />
            Submit
          </Button>
        ) : (
          <>
            <Button variant="primary" size="md" onClick={handleNext}>
              Next card <ArrowRight size={14} />
            </Button>
            {!isCorrect && (
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  setGuess("");
                  setSubmitted(false);
                }}
              >
                <RotateCcw size={14} />
                Try again
              </Button>
            )}
          </>
        )}
        <p className="ml-auto font-caption text-caption italic text-on-surface-variant">
          Card {currentIndex + 1} of {cards.length}
        </p>
      </div>
    </div>
  );
}
