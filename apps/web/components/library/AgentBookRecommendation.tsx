"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { books } from "@/lib/content/fixtures";
import { useProfileStore } from "@/lib/store/profile";
import { useVocabStore } from "@/lib/store/vocab";
import { useTutorLogStore, countsByErrorId } from "@/lib/store/tutorLog";
import {
  recommendBook,
  type RecommendBookResponse,
} from "@/lib/agent";

/**
 * Library "the agent suggests next" card. Calls /api/agent/recommend-book
 * once on mount with the learner's profile, top-3 weak spots, recent saved
 * vocabulary, and the available library bookIds. Renders one book card +
 * the agent's reason.
 *
 * The handler has a deterministic fallback (first un-read book in the
 * library + a generic reason) so this card always populates within one
 * round-trip — even with no LLM key.
 */
export function AgentBookRecommendation() {
  const t = useTranslations("library");
  const cefr = useProfileStore((s) => s.cefr);
  const l1 = useProfileStore((s) => s.l1);
  const lastBookId = useProfileStore((s) => s.lastBookId);
  const vocabEntries = useVocabStore((s) => s.entries);
  const tutorEntries = useTutorLogStore((s) => s.entries);

  const [pick, setPick] = useState<RecommendBookResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    const counts = countsByErrorId(tutorEntries);
    const weakSpots = Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([id]) => id);
    const savedWords = Object.values(vocabEntries)
      .map((e) => e.word)
      .slice(0, 10);
    const recentBooks = lastBookId ? [lastBookId] : [];
    const libraryBookIds = books.map((b) => b.id);

    void recommendBook({
      cefr,
      l1,
      weakSpots,
      savedWords,
      recentBooks,
      libraryBookIds,
    })
      .then((r) => {
        if (!cancelled) setPick(r);
      })
      .catch(() => {
        // Stay silent — TodaysBrief / FeatureShowcase still anchor the page.
      });

    return () => {
      cancelled = true;
    };
    // Deliberately not tracking tutorEntries / vocabEntries — fresh per
    // page load is enough; we don't want a refetch on every correction.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cefr, l1, lastBookId]);

  if (!pick) return null;
  const book = books.find((b) => b.id === pick.bookId);
  if (!book) return null;

  const targetChapter = book.active && book.currentChapter > 0 ? book.currentChapter : 1;
  const href = `/reading/${book.id}/${targetChapter}`;

  return (
    <section className="mx-auto max-w-container-max px-gutter pt-md">
      <div className="rounded-xl border border-secondary/30 bg-secondary-container/15 p-md shadow-soft sm:p-lg">
        <header className="mb-md flex items-start gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-container/40 text-secondary">
            <Sparkles size={18} aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2 className="font-h2 text-lg text-on-surface">
              {t("recommendHeading")}
            </h2>
            <p className="font-caption text-caption text-on-surface-variant">
              {pick.provenance === "fallback"
                ? t("recommendFallbackHint")
                : t("recommendLiveHint", {
                    provider: pick.provenance === "gemini" ? "Gemini" : "Kimi",
                  })}
            </p>
          </div>
        </header>

        <div className="flex items-start gap-md">
          <div className="flex-1">
            <h3 className="font-h2 text-base leading-tight text-on-background">
              {book.title}
            </h3>
            <p className="mt-0.5 font-caption text-caption text-on-surface-variant">
              {book.author}
            </p>
            <p className="mt-2 font-reading-body text-sm italic leading-snug text-on-surface">
              “{pick.reason}”
            </p>
          </div>
          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-secondary px-3 py-2 font-ui-label text-ui-label font-bold text-on-secondary shadow-soft transition-all hover:bg-secondary/90 active:scale-[0.97]"
          >
            <BookOpen size={14} aria-hidden="true" />
            {t("recommendOpen")}
            <ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
