"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChapterContent } from "./ChapterContent";
import { DecisionPoint } from "./DecisionPoint";
import { CefrSwitcher } from "./CefrSwitcher";
import { WatsonReplyForm } from "./WatsonReplyForm";
import { ReadingProgress } from "./ReadingProgress";
import { FontSizeControl } from "./FontSizeControl";
import { TranslationPopover } from "./TranslationPopover";
import { ComprehensionQuiz } from "./ComprehensionQuiz";
import { ChapterSummaryCard } from "./ChapterSummaryCard";
import { GenerateChapterButton } from "./GenerateChapterButton";
import { PreReadingPrep } from "./PreReadingPrep";
import { getChapterQuiz } from "@/content/stories/quizzes";
import { useProfileStore } from "@/lib/store/profile";
import { useAudioStore } from "@/lib/store/audio";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { narrateChapterOpen } from "@/lib/agent-narrator";
import { getBook, getBookChapter } from "@/content/stories/registry";
import { stopSpeaking } from "@/lib/audio";
import { agentMode, getChapter as fetchAgentChapter } from "@/lib/agent";
import type { Paragraph } from "./ChapterContent";

interface ChapterReaderProps {
  bookId: string;
  chapterNumber: number;
  characterPortraitSrc: string;
}

/** Concatenate all text from a paragraph into a single readable string —
 *  used to drive the chapter-wide TTS. */
function paragraphToText(p: Paragraph): string {
  return p.segments
    .map((s) => {
      if (s.type === "text") return s.text;
      if (s.type === "gloss") return s.word;
      if (s.type === "phrasal") return s.verb;
      return "";
    })
    .join("");
}

export function ChapterReader({
  bookId,
  chapterNumber,
  characterPortraitSrc,
}: ChapterReaderProps) {
  const t = useTranslations("reading");
  const cefr = useProfileStore((s) => s.cefr);
  const userVoicePreference = useProfileStore((s) => s.voicePreference);
  const setTrack = useAudioStore((s) => s.setTrack);
  const registerSession = useProfileStore((s) => s.registerSession);
  const setLastBook = useProfileStore((s) => s.setLastBook);
  const appendSessionMinutes = useProfileStore((s) => s.appendSessionMinutes);
  const persistedFontSize = useProfileStore((s) => s.readingFontSize);
  const setReadingFontSize = useProfileStore((s) => s.setReadingFontSize);
  const setChapterScroll = useProfileStore((s) => s.setChapterScroll);
  // Read the saved scroll position via the store's `getState` rather than
  // a selector — we only need it once on mount, and subscribing would
  // cause re-renders every time we save scroll progress.
  const chapterKey = `${bookId}:${chapterNumber}`;
  const logAgent = useAgentActivityStore((s) => s.log);

  // Mark the streak and remember this as the active book — the learner
  // opened a chapter today, and the Library hero needs to know to surface a
  // "Continue Chapter" CTA when they come back.
  useEffect(() => {
    registerSession();
    setLastBook(bookId, chapterNumber);
  }, [registerSession, setLastBook, bookId, chapterNumber]);

  // Measure real reading time. Mount → unmount window is recorded into
  // profile.sessions for the Journal dashboard to consume. Visibility-aware
  // so we don't count time spent on a backgrounded tab.
  useEffect(() => {
    let activeStart = Date.now();
    let accumulated = 0;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        accumulated += Date.now() - activeStart;
      } else {
        activeStart = Date.now();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (document.visibilityState === "visible") {
        accumulated += Date.now() - activeStart;
      }
      const minutes = accumulated / 60_000;
      // Drop trivial sessions (< 10 seconds) — likely a brief click-through.
      if (minutes >= 10 / 60) appendSessionMinutes(minutes);
    };
  }, [appendSessionMinutes, bookId, chapterNumber]);

  // Stop any in-flight narration when leaving the reader so it doesn't keep
  // talking on other screens.
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Scroll-resume: on mount, restore the learner's last scroll position for
  // this chapter; while reading, throttle-save the position so we can pick
  // it up next time. The reading scroll container is the [data-scroll-
  // container="reading"] element rendered by the reading route.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const container = document.querySelector<HTMLElement>(
      "[data-scroll-container='reading']",
    );
    if (!container) return;

    const saved = useProfileStore.getState().lastScrollByChapter[chapterKey] ?? 0;
    if (saved > 0) {
      // requestAnimationFrame so the layout has settled before we scroll.
      requestAnimationFrame(() => {
        container.scrollTop = saved;
      });
    }

    let lastSavedAt = 0;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const now = Date.now();
        if (now - lastSavedAt < 1000) return; // throttle to 1 per second
        lastSavedAt = now;
        setChapterScroll(chapterKey, container.scrollTop);
      });
    };
    container.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      container.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      // Final flush — we always save the final position so quick exits
      // still resume correctly.
      setChapterScroll(chapterKey, container.scrollTop);
    };
  }, [chapterKey, setChapterScroll]);

  const story = getBook(bookId);
  const chapter = getBookChapter(bookId, chapterNumber);

  // Agent-mediated chapter override. In hermes mode the chapter is
  // fetched via /api/agent/chapter, which goes through `handleChapter`
  // server-side; with KIMI_REWRITE_LIVE=1 the paragraphs come back
  // rewritten by Kimi at the requested CEFR. In mock mode we keep the
  // synchronous registry read for instant first paint.
  const [overrideParagraphs, setOverrideParagraphs] = useState<Paragraph[] | null>(null);
  const [agentProvenance, setAgentProvenance] = useState<
    "kimi" | "gemini" | "curated" | null
  >(null);

  // `agentMode` is a module-level constant resolved from env at boot, so it
  // never flips between renders — we don't need to reset state on a
  // (hermes → mock) transition because that transition cannot happen.
  useEffect(() => {
    if (agentMode !== "hermes") return;
    let cancelled = false;
    void fetchAgentChapter(bookId, chapterNumber, cefr)
      .then((payload) => {
        if (cancelled) return;
        setOverrideParagraphs(payload.paragraphs);
        setAgentProvenance(payload.provenance ?? "curated");
      })
      .catch((err) => {
        console.warn("[ChapterReader] agent.getChapter failed:", err);
      });
    return () => {
      cancelled = true;
    };
  }, [bookId, chapterNumber, cefr]);

  const paragraphs = useMemo(
    () =>
      overrideParagraphs ??
      (chapter ? chapter.paragraphsByLevel[cefr] ?? chapter.paragraphsByLevel.B1 : []),
    [chapter, cefr, overrideParagraphs],
  );

  // Compute which CEFR levels actually have a distinct paragraph array vs.
  // referencing the same source as another level. CefrSwitcher uses this to
  // show the user which pills do something — and which would silently
  // re-render identical text.
  const availableLevels = useMemo(() => {
    if (!chapter) return [] as Array<"A1" | "A2" | "B1" | "B2" | "C1" | "C2">;
    const seen = new Set<unknown>();
    const out: Array<"A1" | "A2" | "B1" | "B2" | "C1" | "C2"> = [];
    for (const lvl of ["A1", "A2", "B1", "B2", "C1", "C2"] as const) {
      const arr = chapter.paragraphsByLevel[lvl];
      if (!arr) continue;
      if (seen.has(arr)) continue;
      seen.add(arr);
      out.push(lvl);
    }
    return out;
  }, [chapter]);

  const character = useMemo(() => {
    if (!story) return null;
    return (
      story.characters[story.primaryCharacterId] ??
      Object.values(story.characters)[0] ??
      null
    );
  }, [story]);

  // Per-character voice trumps the user's global preference: when Sherlock
  // speaks, he should sound like Sherlock — not whatever the learner picked
  // in settings.
  const voicePreference = character?.voicePreference ?? userVoicePreference;

  // Log chapter-open exactly once per (chapterId, cefr) combination per mount.
  const loggedKeyRef = useRef<string>("");
  useEffect(() => {
    if (!chapter || chapter.meta.status === "locked") return;
    const key = `${chapter.meta.id}:${cefr}`;
    if (loggedKeyRef.current === key) return;
    loggedKeyRef.current = key;
    logAgent(narrateChapterOpen(chapter.meta.title, cefr, chapter.meta.number));
  }, [chapter, cefr, logAgent]);

  // Build the full chapter text + paragraph char ranges. The ranges drive
  // karaoke-style highlight: when SpeechSynthesis fires a boundary event,
  // the audio store maps the char index back to a paragraph index.
  const { fullChapterText, paragraphRanges } = useMemo(() => {
    let cursor = 0;
    const ranges: Array<{ start: number; end: number }> = [];
    const parts: string[] = [];
    paragraphs.forEach((p, i) => {
      const t = paragraphToText(p);
      const start = cursor;
      const end = cursor + t.length;
      ranges.push({ start, end });
      parts.push(t);
      cursor = end + (i < paragraphs.length - 1 ? 2 : 0); // "\n\n"
    });
    return {
      fullChapterText: parts.join("\n\n"),
      paragraphRanges: ranges,
    };
  }, [paragraphs]);

  useEffect(() => {
    if (!chapter || !character || !fullChapterText) return;
    const previewLine =
      paragraphs[0]?.segments.find((s) => s.type === "text")?.text ??
      `Welcome to ${chapter.meta.title}.`;
    // Resume offset: if the learner stopped mid-chapter previously, the
    // next play() starts near where they left off. Read once at mount-time
    // via getState() so we don't subscribe and re-trigger this effect on
    // every audio-position write.
    const resumeFromCharIndex =
      useProfileStore.getState().lastAudioCharByChapter[chapterKey] ?? 0;
    setTrack({
      title: previewLine.length > 80 ? `${previewLine.slice(0, 77)}…` : previewLine,
      character: character.name,
      context: `${chapter.meta.title} • Ch. ${chapter.meta.number} • ${cefr}`,
      text: fullChapterText,
      paragraphRanges,
      voicePreference,
      avatarSrc: characterPortraitSrc,
      chapterKey,
      resumeFromCharIndex,
    });
  }, [
    paragraphs,
    fullChapterText,
    paragraphRanges,
    cefr,
    setTrack,
    characterPortraitSrc,
    chapter,
    character,
    voicePreference,
    chapterKey,
  ]);

  if (!chapter) {
    return (
      <div className="flex h-full items-center justify-center py-xl text-center">
        <div className="max-w-md">
          <h2 className="mb-md font-h2 text-h2 text-on-surface">{t("chapterNotFound")}</h2>
          <p className="font-reading-body text-base text-on-surface-variant">
            {t("chapterNotFoundBody")}
          </p>
        </div>
      </div>
    );
  }

  if (chapter.meta.status === "locked") {
    return (
      <div className="flex h-full items-center justify-center py-xl text-center">
        <div className="max-w-md">
          <span className="mb-2 inline-block rounded-full bg-surface-container-high px-3 py-0.5 font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            {t("chapterLocked")}
          </span>
          <h2 className="mb-md font-h1 text-h1 text-on-surface">
            {chapter.meta.title}
          </h2>
          <p className="font-reading-body text-base text-on-surface-variant">
            {t("chapterLockedBody")}
          </p>
        </div>
      </div>
    );
  }

  // The character whose voice surfaces an in-character correction. Always
  // the book's primary character — Sherlock for the Holmes stories,
  // Elizabeth for Pride & Prejudice, etc. The tutor template pool in
  // characterCorrections.ts falls back to a generic narrator turn for
  // characters without a hand-authored template.
  const characterIdForCorrection =
    story?.primaryCharacterId ?? "sherlock-holmes";

  // Pair the protagonist with a sidekick character so the reader sees both
  // voices reacting to the same line. The Hermes gateway runs the two LLM
  // calls in parallel — this is the "concurrent subagents" path the
  // skill package was designed for. New books can extend this map.
  const SIDEKICK_BY_PRIMARY: Record<string, string> = {
    "sherlock-holmes": "john-watson",
  };
  const secondaryCharacterId = SIDEKICK_BY_PRIMARY[characterIdForCorrection];

  return (
    <>
      <ReadingProgress />

      <div data-book-page className="book-page animate-page-open">

      <header className="mb-12">
        <h1 className="mb-2 font-h1 text-h1 text-on-surface">
          {chapter.meta.title}
        </h1>
        <div className="flex flex-wrap items-center gap-md border-b border-outline-variant pb-md font-caption text-caption text-on-surface-variant">
          <span>{chapter.meta.author}</span>
          <span className="h-1 w-1 rounded-full bg-outline-variant" />
          <span>{t("minRead", { n: chapter.meta.readMinutes })}</span>
          <span className="h-1 w-1 rounded-full bg-outline-variant" />
          <span>{t("adaptedLive")}</span>
          {(agentProvenance === "kimi" || agentProvenance === "gemini") && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-container/40 px-2 py-0.5 font-technical text-[10px] font-bold uppercase tracking-widest text-on-primary-container">
              ✦ {agentProvenance === "gemini" ? t("geminiBadge") : t("kimiBadge")}
            </span>
          )}
          <span className="ml-auto flex items-center gap-2">
            <FontSizeControl value={persistedFontSize} onChange={setReadingFontSize} />
            <CefrSwitcher availableLevels={availableLevels} />
          </span>
        </div>
      </header>

      {/* Pre-reading prep — primes 5 new words before the chapter starts */}
      <PreReadingPrep
        paragraphs={paragraphs}
        chapterTitle={chapter.meta.title}
        chapterId={chapter.meta.id}
      />

      {/* Continuous, flowing chapter text — no inserts, no breaks */}
      <div id={`chapter-body-${chapter.meta.id}`}>
        <ChapterContent
          paragraphs={paragraphs}
          fontSizePx={persistedFontSize}
          chapterId={chapter.meta.id}
        />
      </div>

      {/* Reply opportunity, after the reader has finished the chapter */}
      <WatsonReplyForm
        characterId={characterIdForCorrection}
        secondaryCharacterId={secondaryCharacterId}
        prompt={
          bookId === "sherlock-bohemia"
            ? "Sherlock turns toward you. Reply as Watson."
            : `${character?.name ?? "The character"} pauses. How would you reply?`
        }
        sceneContext={chapter.meta.id}
      />

      {(() => {
        const quiz = getChapterQuiz(chapter.meta.id);
        if (!quiz || quiz.length === 0) return null;
        return <ComprehensionQuiz chapterId={chapter.meta.id} questions={quiz} />;
      })()}

      <ChapterSummaryCard
        chapterText={fullChapterText}
        cacheKey={`${chapter.meta.id}:${cefr}`}
      />

      <DecisionPoint
        question={chapter.decision.question}
        options={chapter.decision.options}
      />

      <GenerateChapterButton bookId={bookId} currentChapterNumber={chapterNumber} />

      <div className="h-32" />

      </div>{/* /book-page */}

      {/* Single popover serving every clickable word on the page */}
      <TranslationPopover />
    </>
  );
}
