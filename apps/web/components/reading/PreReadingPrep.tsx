"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVocabStore } from "@/lib/store/vocab";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { narratePrepWordsSaved, narratePrepComplete } from "@/lib/agent-narrator";
import { cn } from "@/lib/utils";
import type { Paragraph, Segment } from "./ChapterContent";

interface PreReadingPrepProps {
  paragraphs: Paragraph[];
  chapterTitle: string;
  chapterId: string;
}

interface PrepCard {
  id: string;
  word: string;
  ipa: string;
  pos: string;
  translation: string;
  example: string;
}

/** Pull up to 5 unique glossed words from the chapter's first few paragraphs.
 *  We bias to the front so the prep covers what the learner sees first. */
function extractPrepCards(paragraphs: Paragraph[], limit = 5): PrepCard[] {
  const seen = new Set<string>();
  const out: PrepCard[] = [];
  for (const p of paragraphs) {
    for (const s of p.segments as Segment[]) {
      if (s.type !== "gloss") continue;
      const key = s.word.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        id: s.id,
        word: s.word,
        ipa: s.ipa,
        pos: s.pos,
        translation: s.translation,
        example: s.example,
      });
      if (out.length >= limit) return out;
    }
  }
  return out;
}

const Sparkles = (Icons as unknown as Record<string, LucideIcon>).Sparkles;
const ChevronLeft = (Icons as unknown as Record<string, LucideIcon>).ChevronLeft;
const ChevronRight = (Icons as unknown as Record<string, LucideIcon>).ChevronRight;
const BookOpen = (Icons as unknown as Record<string, LucideIcon>).BookOpen;
const RotateCcw = (Icons as unknown as Record<string, LucideIcon>).RotateCcw;

export function PreReadingPrep({ paragraphs, chapterTitle, chapterId }: PreReadingPrepProps) {
  const t = useTranslations("reading");
  const cards = useMemo(() => extractPrepCards(paragraphs, 5), [paragraphs]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const saveWord = useVocabStore((s) => s.saveWord);
  const entries = useVocabStore((s) => s.entries);
  const logAgent = useAgentActivityStore((s) => s.log);

  if (cards.length === 0) return null;

  const card = cards[index];
  // The current card's individual save state — drives the per-card bookmark
  // affordance if/when one is added. The Save-all button below uses
  // `allSaved` so the button only goes "Saved" when every card is saved,
  // not just the one in view.
  const cardSaved = Boolean(entries[card.id]);
  const allSaved = cards.every((c) => Boolean(entries[c.id]));

  if (collapsed) {
    return (
      <div className="mb-8 flex items-center justify-between rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2">
        <span className="flex items-center gap-2 font-caption text-caption text-on-surface-variant">
          <Sparkles className="h-3.5 w-3.5 text-amber-700" aria-hidden />
          {t("prepKeyWordsPrimed", { n: cards.length })}
        </span>
        <button
          type="button"
          onClick={() => {
            setCollapsed(false);
            setIndex(0);
            setFlipped(false);
          }}
          className="font-ui-label text-[11px] font-bold uppercase tracking-widest text-amber-800 hover:text-amber-900"
        >
          {t("prepReviewAgain")}
        </button>
      </div>
    );
  }

  const goPrev = () => {
    setFlipped(false);
    setIndex((i) => (i - 1 + cards.length) % cards.length);
  };
  const goNext = () => {
    setFlipped(false);
    setIndex((i) => (i + 1) % cards.length);
  };

  const handleSaveAll = () => {
    cards.forEach((c) => {
      saveWord({
        id: c.id,
        word: c.word,
        ipa: c.ipa,
        pos: c.pos,
        translation: c.translation,
        example: c.example,
      });
    });
    logAgent(
      narratePrepWordsSaved(cards.length, chapterTitle, cards.map((c) => c.word)),
    );
  };

  const handleBegin = () => {
    logAgent(narratePrepComplete(chapterTitle, cards.length));
    setCollapsed(true);
    // Smooth scroll the chapter body into view.
    if (typeof window !== "undefined") {
      const target = document.getElementById(`chapter-body-${chapterId}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <section
      aria-label="Pre-reading vocabulary prep"
      className="mb-12 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-rose-50 p-6 shadow-soft"
    >
      <header className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-amber-700" aria-hidden />
          <h2 className="font-h3 text-base font-bold text-on-surface">
            {t("prepHeading", { n: cards.length })}
          </h2>
        </div>
        <span className="font-ui-label text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
          {t("prepCounter", { i: index + 1, total: cards.length })}
        </span>
      </header>

      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        className={cn(
          "relative mb-4 flex min-h-[180px] cursor-pointer flex-col justify-center rounded-xl border bg-surface-container-lowest px-6 py-5 text-center shadow-inner-soft transition-all",
          flipped ? "border-amber-400" : "border-outline-variant",
        )}
      >
        {!flipped ? (
          <>
            <p className="mb-2 font-h1 text-3xl text-on-surface">{card.word}</p>
            <p className="mb-3 font-mono text-caption text-on-surface-variant">{card.ipa}</p>
            <p className="font-caption text-caption italic text-on-surface-variant">
              {t("prepTapReveal", { pos: card.pos })}
            </p>
          </>
        ) : (
          <>
            <p className="mb-3 font-h2 text-xl font-bold text-amber-900">
              {card.translation}
            </p>
            <p className="font-reading-body text-sm leading-relaxed text-on-surface">
              &ldquo;{card.example}&rdquo;
            </p>
          </>
        )}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={goPrev}
          disabled={cards.length < 2}
          className="flex items-center gap-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 font-ui-label text-[11px] font-bold uppercase tracking-widest text-on-surface-variant transition hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
          {t("prev")}
        </button>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="flex items-center gap-1 font-ui-label text-[11px] font-bold uppercase tracking-widest text-amber-800 hover:text-amber-900"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          {t("flip")}
        </button>
        <button
          type="button"
          onClick={goNext}
          disabled={cards.length < 2}
          className="flex items-center gap-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 font-ui-label text-[11px] font-bold uppercase tracking-widest text-on-surface-variant transition hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t("next")}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>

      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          onClick={handleSaveAll}
          disabled={allSaved}
          aria-label={
            allSaved
              ? "All prep words already saved to lexicon"
              : `Save ${cards.length} prep words to lexicon`
          }
        >
          {allSaved
            ? t("prepSaveAllDone")
            : cardSaved
              ? t("prepSaveRemaining", { n: cards.filter((c) => !entries[c.id]).length })
              : t("prepSaveAll")}
        </Button>
        <Button onClick={handleBegin} className="gap-2">
          <BookOpen className="h-4 w-4" aria-hidden />
          {t("prepBegin")}
        </Button>
      </div>
    </section>
  );
}
