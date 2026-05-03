/**
 * Voicing helpers that turn raw agent actions into narrator-friendly lines.
 * Used by callers logging into the agent activity store. The voice is the
 * agent itself ("I noticed…", "I bumped…") so the panel reads as a real
 * companion rather than a system log.
 */

import type { AgentEventKind } from "@/lib/store/agentActivity";

export interface AgentEventDraft {
  kind: AgentEventKind;
  summary: string;
  detail?: string;
  action?: string;
}

const ICON_BY_KIND: Record<AgentEventKind, string> = {
  "chapter-open": "📖",
  "tutor-correction": "👁",
  "vocab-save": "🔖",
  "level-change": "🎚",
  "streak-grow": "🔥",
  "self-improvement": "🧠",
  "rewriter-call": "✍︎",
  "tts-render": "🎙",
};

export const eventIcon = (k: AgentEventKind): string => ICON_BY_KIND[k] ?? "•";

export const narrateChapterOpen = (
  title: string,
  cefr: string,
  number: number,
): AgentEventDraft => ({
  kind: "chapter-open",
  summary: `Opened "${title}"`,
  detail: `Chapter ${number} • rendered at ${cefr}`,
  action: "I'll keep an eye on the structures you reach for.",
});

export const narrateTutorCorrection = (
  category: string,
  pattern: string,
  occurrence: number,
): AgentEventDraft => {
  const niceCategory = category.replaceAll("_", " ");
  return {
    kind: "tutor-correction",
    summary: `Sherlock noticed a ${niceCategory} pattern.`,
    detail: pattern.replaceAll("_", " "),
    action:
      occurrence === 1
        ? "Logged it quietly — first time today."
        : occurrence === 2
        ? "Logged again — twice today now."
        : `Logged for the ${occurrence}${ordinal(occurrence)} time. I'll surface a drill on the Journal.`,
  };
};

export const narrateVocabSave = (word: string, translation: string): AgentEventDraft => ({
  kind: "vocab-save",
  summary: `Saved "${word}" to your lexicon.`,
  detail: translation,
  action: "It'll resurface in spaced review.",
});

export const narrateLevelChange = (from: string, to: string): AgentEventDraft => ({
  kind: "level-change",
  summary: `Adjusted your reading level: ${from} → ${to}.`,
  action:
    from === to
      ? "No change — confirming your current level."
      : "Your next chapter will render at the new level.",
});

export const narrateStreakGrow = (days: number): AgentEventDraft => ({
  kind: "streak-grow",
  summary: `Streak now ${days} day${days === 1 ? "" : "s"}.`,
  action: "I'll keep the lamp lit.",
});

export const narrateSelfImprovement = (note: string): AgentEventDraft => ({
  kind: "self-improvement",
  summary: "I revised my notes on you.",
  detail: note,
  action: "Future chapters will reflect this.",
});

export const narrateRewriterCall = (
  cefr: string,
  provenance: "kimi" | "gemini" | "curated",
): AgentEventDraft => {
  const providerLabel =
    provenance === "kimi"
      ? "Kimi K2.6"
      : provenance === "gemini"
        ? "Gemini"
        : null;
  return {
    kind: "rewriter-call",
    summary: providerLabel
      ? `${providerLabel} rewrote the chapter at ${cefr}.`
      : `Loaded the curated ${cefr} pass.`,
    action: providerLabel
      ? "Live rewrite, fresh for you."
      : "Pre-curated by the rewriter pipeline.",
  };
};

export const narrateTtsRender = (
  provider: "browser" | "minimax",
  voicePref: string,
): AgentEventDraft => ({
  kind: "tts-render",
  summary:
    provider === "minimax"
      ? "MiniMax voiced the line."
      : "Browser SpeechSynthesis voiced the line.",
  detail: `Voice preference: ${voicePref}`,
});

/**
 * Pre-reading prep events — both the bulk word save and the "begin reading"
 * transition route through here so the agent panel reads as a single
 * coherent voice instead of inline ad-hoc messages.
 */
export const narratePrepWordsSaved = (
  count: number,
  chapterTitle: string,
  words: string[],
): AgentEventDraft => ({
  kind: "vocab-save",
  summary: `${count} words primed before "${chapterTitle}".`,
  detail: words.join(", "),
  action: "I'll resurface these in tomorrow's review.",
});

export const narratePrepComplete = (
  chapterTitle: string,
  count: number,
): AgentEventDraft => ({
  kind: "chapter-open",
  summary: `Pre-reading prep complete · ${chapterTitle}.`,
  detail: `Primed ${count} new words.`,
  action: "Reading begins.",
});

/**
 * Comprehension quiz outcome.
 */
export const narrateQuizComplete = (
  chapterId: string,
  correct: number,
  total: number,
): AgentEventDraft => {
  const pct = Math.round((correct / total) * 100);
  return {
    kind: "self-improvement",
    summary: `Comprehension quiz: ${correct}/${total} (${pct}%)`,
    detail: `Chapter ${chapterId}`,
    action:
      pct === 100
        ? "Perfect — chapter understood at full depth."
        : pct >= 67
          ? "Strong grasp. I'll bring forward the next chapter at the same level."
          : "Some details missed — I'll mark the chapter for a re-read.",
  };
};

/**
 * Generate-chapter completion. Provenance "kimi" means the chapter is a
 * live K2.6 continuation; "mock" means the in-process backend templated it.
 */
export const narrateChapterGenerated = (
  title: string,
  paragraphCount: number,
  cefr: string,
  provenance: "kimi" | "gemini" | "mock",
): AgentEventDraft => {
  const isLive = provenance === "kimi" || provenance === "gemini";
  const provider =
    provenance === "kimi" ? "Kimi" : provenance === "gemini" ? "Gemini" : "Hermes";
  return {
    kind: "self-improvement",
    summary: `${provider} generated a new chapter.`,
    detail: `${title} • ${paragraphCount} paragraphs • level ${cefr}`,
    action: isLive
      ? "Live LLM continuation, written for your level."
      : "Templated continuation. Set KIMI_API_KEY or GEMINI_API_KEY for live story-aware generation.",
  };
};

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}
