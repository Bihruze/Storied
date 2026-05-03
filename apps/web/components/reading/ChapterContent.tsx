"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Play, Pause } from "lucide-react";
import { GlossedWord } from "./GlossedWord";
import { PhrasalGloss } from "./PhrasalGloss";
import { ClickableText } from "./ClickableText";
import { ParagraphNote } from "./ParagraphNote";
import { useAudioStore } from "@/lib/store/audio";
import { cn } from "@/lib/utils";

export type Segment =
  | { type: "text"; text: string }
  | { type: "gloss"; id: string; word: string; ipa: string; pos: string; translation: string; example: string }
  | { type: "phrasal"; verb: string; gloss: string }
  | { type: "br" };

export interface Paragraph {
  segments: Segment[];
  /** A phrasal-verb gloss block rendered below this paragraph */
  trailingGloss?: { verb: string; gloss: string };
}

interface ChapterContentProps {
  paragraphs: Paragraph[];
  /** Current font size in pixels — controls reading column type size */
  fontSizePx?: number;
  /** Optional chapter id — when provided, enables paragraph-level notes */
  chapterId?: string;
}

export function ChapterContent({ paragraphs, fontSizePx, chapterId }: ChapterContentProps) {
  const t = useTranslations("reading");
  const currentParagraph = useAudioStore((s) => s.currentParagraph);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const track = useAudioStore((s) => s.track);
  const play = useAudioStore((s) => s.play);
  const pause = useAudioStore((s) => s.pause);
  const refs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (!isPlaying || currentParagraph < 0) return;
    const el = refs.current[currentParagraph];
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [currentParagraph, isPlaying]);

  // Per-paragraph play button: jumps audio to the char-index range start of
  // that paragraph. The chapter-level track must already be loaded (the
  // ChapterReader sets it on mount), so we just dispatch play(startIdx).
  // If this paragraph is currently playing, the button toggles pause.
  const playFromParagraph = (i: number) => {
    if (!track) return;
    const range = track.paragraphRanges[i];
    if (!range) return;
    if (isPlaying && currentParagraph === i) {
      pause();
      return;
    }
    play(range.start);
  };

  return (
    <article
      className="space-y-8 font-reading-body leading-relaxed text-on-surface"
      style={{
        fontSize: fontSizePx ? `${fontSizePx}px` : undefined,
      }}
    >
      {paragraphs.map((p, i) => {
        const isActive = isPlaying && currentParagraph === i;
        const canPlay = !!track;
        return (
          <div
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-para-index={i}
            className={cn(
              "group relative rounded-md transition-all duration-500",
              isActive && "bg-primary-container/15 px-md py-2 ring-1 ring-primary/20",
            )}
          >
            {chapterId && <ParagraphNote chapterId={chapterId} paragraphIndex={i} />}
            {canPlay && (
              <button
                type="button"
                onClick={() => playFromParagraph(i)}
                aria-label={
                  isActive
                    ? t("paragraphPause")
                    : t("paragraphPlay", { n: i + 1 })
                }
                title={
                  isActive
                    ? t("paragraphPause")
                    : t("paragraphPlay", { n: i + 1 })
                }
                className={cn(
                  "absolute -left-10 top-0.5 hidden h-7 w-7 items-center justify-center rounded-full border bg-surface-container-lowest text-on-surface-variant shadow-soft transition-all md:inline-flex",
                  isActive
                    ? "border-primary text-primary opacity-100"
                    : "border-outline-variant opacity-0 hover:border-primary hover:text-primary group-hover:opacity-100 focus-visible:opacity-100",
                )}
              >
                {isActive ? (
                  <Pause size={12} aria-hidden="true" />
                ) : (
                  <Play size={12} aria-hidden="true" />
                )}
              </button>
            )}
            <p>
              {p.segments.map((seg, j) => {
                if (seg.type === "text") return <ClickableText key={j} text={seg.text} chapterId={chapterId} />;
                if (seg.type === "gloss")
                  return (
                    <GlossedWord
                      key={j}
                      id={seg.id}
                      word={seg.word}
                      ipa={seg.ipa}
                      pos={seg.pos}
                      translation={seg.translation}
                      example={seg.example}
                    />
                  );
                if (seg.type === "phrasal")
                  return (
                    <span key={j}>
                      <em className="text-primary/80">{seg.verb}</em>
                    </span>
                  );
                return null;
              })}
            </p>
            {p.trailingGloss && (
              <PhrasalGloss verb={p.trailingGloss.verb} gloss={p.trailingGloss.gloss} />
            )}
          </div>
        );
      })}
    </article>
  );
}
