"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, RefreshCw, Sparkles } from "lucide-react";
import { summarizeChapter, type SummarizeChapterResponse } from "@/lib/agent";
import { useProfileStore } from "@/lib/store/profile";

interface ChapterSummaryCardProps {
  chapterText: string;
  /** Stable id used to key the cache so navigating away + back doesn't refetch */
  cacheKey: string;
}

const CACHE = new Map<string, SummarizeChapterResponse>();

/**
 * Post-chapter recap card. After the comprehension quiz the agent emits a
 * 2-4 sentence summary of the chapter the learner just read. Useful as a
 * retention check and as a "the agent was actually paying attention" signal.
 *
 * The handler has a deterministic fallback (first + last sentence of the
 * chapter), so this card always populates within one round-trip even
 * without an LLM key.
 */
export function ChapterSummaryCard({ chapterText, cacheKey }: ChapterSummaryCardProps) {
  const t = useTranslations("reading");
  const cefr = useProfileStore((s) => s.cefr);
  const l1 = useProfileStore((s) => s.l1);
  const [summary, setSummary] = useState<SummarizeChapterResponse | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mount-time fetch: cache-aware, cancellation-safe. The setState calls
  // are intentional — this is the standard "fetch on mount + cache hit
  // shortcut" pattern. Regenerate button (below) is the event-handler
  // path that doesn't need to live in an effect.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!chapterText.trim()) return;
    let cancelled = false;
    const cached = CACHE.get(cacheKey);
    if (cached) {
      setSummary(cached);
      return;
    }
    setPending(true);
    setError(null);
    void summarizeChapter({ chapterText, cefr, l1 })
      .then((r) => {
        if (cancelled) return;
        CACHE.set(cacheKey, r);
        setSummary(r);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!cancelled) setPending(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cacheKey, chapterText, cefr, l1]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const regenerate = async () => {
    if (!chapterText.trim()) return;
    setPending(true);
    setError(null);
    try {
      const r = await summarizeChapter({ chapterText, cefr, l1 });
      CACHE.set(cacheKey, r);
      setSummary(r);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="my-xl rounded-xl border border-secondary/30 bg-secondary-container/15 p-lg">
      <header className="mb-md flex items-start gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-container/40 text-secondary">
          <Sparkles size={18} aria-hidden="true" />
        </div>
        <div className="flex-1">
          <h3 className="font-h2 text-lg text-on-surface">
            {t("summaryHeading")}
          </h3>
          <p className="font-caption text-caption text-on-surface-variant">
            {pending
              ? t("summaryWriting")
              : summary
                ? summary.provenance === "fallback"
                  ? t("summaryFallbackHint")
                  : t("summaryLiveHint", {
                      provider:
                        summary.provenance === "gemini" ? "Gemini" : "Kimi",
                    })
                : t("summaryEmpty")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void regenerate()}
          disabled={pending}
          aria-label={t("summaryRegenerate")}
          title={t("summaryRegenerate")}
          className="rounded-md border border-outline-variant bg-surface-container-lowest p-1.5 text-on-surface-variant transition-colors hover:border-secondary hover:text-secondary disabled:opacity-50"
        >
          {pending ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <RefreshCw size={14} />
          )}
        </button>
      </header>

      {error && (
        <p className="rounded-md border border-error/30 bg-error-container/30 px-3 py-2 font-caption text-caption text-on-error-container">
          {error}
        </p>
      )}

      {summary && !error && (
        <p className="font-reading-body text-base leading-relaxed text-on-surface">
          {summary.summary}
        </p>
      )}
    </section>
  );
}
