"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useVocabStore } from "@/lib/store/vocab";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { narrateVocabSave } from "@/lib/agent-narrator";

export interface GlossedWordProps {
  /** A unique id stable across renders. Convention: `${chapterId}:${word}` */
  id: string;
  word: string;
  ipa: string;
  pos: string;
  translation: string;
  example: string;
}

export function GlossedWord({ id, word, ipa, pos, translation, example }: GlossedWordProps) {
  const t = useTranslations("reading");
  const [open, setOpen] = useState(false);
  const saved = useVocabStore((s) => Boolean(s.entries[id]));
  const saveWord = useVocabStore((s) => s.saveWord);
  const logAgent = useAgentActivityStore((s) => s.log);

  const handleSave = () => {
    if (saved) return;
    saveWord({ id, word, ipa, pos, translation, example });
    logAgent(narrateVocabSave(word, translation));
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <span
          tabIndex={0}
          role="button"
          aria-label={`Translate ${word}`}
          aria-expanded={open}
          className="dotted-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface rounded"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpen((o) => !o);
            } else if (e.key === "Escape") {
              setOpen(false);
            } else if (e.key === "s" || e.key === "S") {
              // Power-user shortcut hinted by the popover's "(S)" tooltip.
              e.preventDefault();
              handleSave();
            }
          }}
        >
          {word}
        </span>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        sideOffset={8}
        className="w-72"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <div className="mb-1 flex items-baseline justify-between">
          <span className="font-h2 text-lg text-primary">{word}</span>
          <button
            type="button"
            onClick={handleSave}
            className="text-on-surface-variant transition-colors hover:text-primary"
            aria-label={saved ? t("glossSavedAria") : t("glossSaveAria")}
            title={saved ? t("glossSavedTitle") : t("glossSaveTitle")}
          >
            {saved ? (
              <BookmarkCheck size={16} className="text-primary" />
            ) : (
              <Bookmark size={16} />
            )}
          </button>
        </div>
        <div className="mb-3 font-technical text-caption italic text-on-surface-variant">
          {ipa} • {pos}
        </div>
        <div className="mb-2">
          <span className="font-ui-label text-ui-label">
            <strong className="text-primary" lang="tr">{translation}</strong>{" "}
            <span className="text-on-surface-variant">(Turkish)</span>
          </span>
        </div>
        <p className="border-l-2 border-primary-container pl-3 font-reading-body text-caption italic text-on-surface-variant">
          {example}
        </p>
      </PopoverContent>
    </Popover>
  );
}
