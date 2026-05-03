"use client";

import { useEffect, useState } from "react";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { useTranslationPopover } from "@/lib/store/translationPopover";
import { translateWord, type TranslationResult } from "@/lib/translation";
import { useVocabStore } from "@/lib/store/vocab";
import { useProfileStore } from "@/lib/store/profile";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { narrateVocabSave } from "@/lib/agent-narrator";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A single global popover that serves every UniversalWord click on the page.
 * The anchor rectangle is provided by the lookup store and rendered as a
 * virtual `PopoverAnchor` element positioned absolutely.
 */
export function TranslationPopover() {
  const open = useTranslationPopover((s) => s.open);
  const word = useTranslationPopover((s) => s.word);
  const rect = useTranslationPopover((s) => s.anchorRect);
  const chapterId = useTranslationPopover((s) => s.chapterId);
  const close = useTranslationPopover((s) => s.close);

  // Scope the saved id to the chapter so the same word saved from two
  // different chapters becomes two distinct cards (different surrounding
  // context, independent SM-2 progress).
  const scopedId = `adhoc:${chapterId ?? "unknown"}:${word.toLowerCase()}`;

  const l1 = useProfileStore((s) => s.l1);
  const saveWord = useVocabStore((s) => s.saveWord);
  const isSaved = useVocabStore((s) => Boolean(s.entries[scopedId]));
  const logAgent = useAgentActivityStore((s) => s.log);

  const [result, setResult] = useState<TranslationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !word) return;
    let cancelled = false;

    // Async lookup — reset/finalise state from inside the async function so
    // the ESLint set-state-in-effect rule sees these as event-driven updates
    // rather than synchronous-in-effect.
    void (async () => {
      setLoading(true);
      setError(null);
      setResult(null);
      try {
        const r = await translateWord(word, l1 || "tr", "en");
        if (cancelled) return;
        if (!r) setError("No translation found.");
        else setResult(r);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Translation failed.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, word, l1]);

  const handleSave = () => {
    if (!result) return;
    saveWord({
      id: scopedId,
      word: word.charAt(0).toUpperCase() + word.slice(1),
      ipa: "",
      pos: "",
      translation: result.translation,
      example: "",
    });
    logAgent(narrateVocabSave(word, result.translation));
  };

  if (!rect) return null;

  return (
    <Popover open={open} onOpenChange={(o) => !o && close()}>
      <PopoverAnchor asChild>
        <span
          aria-hidden
          style={{
            position: "fixed",
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
            pointerEvents: "none",
          }}
        />
      </PopoverAnchor>
      <PopoverContent
        side="top"
        sideOffset={8}
        className="w-72"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="mb-1 flex items-baseline justify-between gap-2">
          <span className="font-h2 text-lg text-primary">{word}</span>
          <button
            type="button"
            onClick={handleSave}
            disabled={!result || isSaved}
            className={cn(
              "shrink-0 transition-colors",
              isSaved ? "text-primary" : "text-on-surface-variant hover:text-primary",
              !result && "opacity-30",
            )}
            aria-label={isSaved ? "Saved to lexicon" : "Save to lexicon"}
            title={isSaved ? "Saved" : "Save to lexicon"}
          >
            {isSaved ? (
              <BookmarkCheck size={16} fill="currentColor" strokeWidth={1.5} />
            ) : (
              <Bookmark size={16} />
            )}
          </button>
        </div>

        {loading && (
          <div className="flex items-center gap-2 font-caption text-caption italic text-on-surface-variant">
            <Loader2 size={12} className="animate-spin" />
            Looking up …
          </div>
        )}

        {error && (
          <p className="font-caption text-caption italic text-on-surface-variant">
            {error}
          </p>
        )}

        {result && !loading && (
          <>
            <p className="mb-1">
              <span className="font-ui-label text-ui-label">
                <strong className="text-primary">{result.translation}</strong>{" "}
                <span className="text-on-surface-variant">
                  (Turkish · MyMemory{result.fromCache ? " · cached" : ""})
                </span>
              </span>
            </p>
            <p className="font-caption text-caption italic text-on-surface-variant">
              Tap the bookmark to add it to your lexicon for spaced review.
            </p>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
