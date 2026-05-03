/**
 * CEFR estimator — TypeScript port of
 * skills/storied/scripts/cefr_estimator.py.
 *
 * Feature-counting heuristic that runs in the browser during onboarding.
 * In production this is replaced by Kimi K2.6 prompted with the
 * level-probe.txt template; the JS port keeps onboarding instant + offline.
 */

import type { CefrLevel } from "./transferErrors";

// All regexes mirror skills/storied/scripts/cefr_estimator.py exactly so the
// browser fast path and the canonical Python subagent always score the same
// transcript identically. Do not extend either side without porting the
// other.
function countClauses(sentence: string): number {
  const matches = sentence.match(
    /\b(that|which|because|when|while|if|although|though)\b/gi,
  );
  return 1 + (matches?.length ?? 0);
}

function hasPresentPerfect(text: string): boolean {
  return /\b(have|has)\s+\w+ed\b/i.test(text);
}

function hasConditional(text: string): boolean {
  return (
    /\bif\s+I\s+(were|had|would)\b/i.test(text) ||
    /\bwould\s+\w+\b/i.test(text)
  );
}

function hasPassive(text: string): boolean {
  return /\b(was|were|is|are|been)\s+\w+ed\s+by\b/i.test(text);
}

export interface CefrEstimate {
  cefr: CefrLevel;
  description: string;
  score: number;
  confidence: number;
  features: string[];
  firstChapterRecommendation: "sherlock-bohemia" | "alice-wonderland" | "pride-and-prejudice";
}

const DESCRIPTION: Record<CefrLevel, string> = {
  A1: "Beginner",
  A2: "Elementary",
  B1: "Intermediate Scholar",
  B2: "Upper Intermediate",
  C1: "Advanced",
  C2: "Mastery",
};

export function estimateCefr(turns: string[]): CefrEstimate {
  const full = turns.join(" ").trim();
  const sentences = full
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const totalWords = sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0);
  const avgLength = sentences.length ? totalWords / sentences.length : 0;
  const avgClauses = sentences.length
    ? sentences.reduce((sum, s) => sum + countClauses(s), 0) / sentences.length
    : 0;

  const features: string[] = [];
  let score = 0;

  if (avgLength >= 5) {
    score += 1;
    features.push("avg sentence length ≥ 5");
  }
  if (avgLength >= 8) {
    score += 1;
    features.push("avg sentence length ≥ 8");
  }
  if (avgLength >= 12) {
    score += 1;
    features.push("avg sentence length ≥ 12");
  }

  if (avgClauses >= 1.4) {
    score += 1;
    features.push("subordinate clauses present");
  }

  if (/\b\w+ed\b/i.test(full)) {
    score += 1;
    features.push("past simple in use");
  }

  if (hasPresentPerfect(full)) {
    score += 2;
    features.push("present perfect attempted");
  }

  if (hasConditional(full)) {
    score += 2;
    features.push("conditional / hypothetical attempted");
  }

  if (hasPassive(full)) {
    score += 1;
    features.push("passive voice in use");
  }

  // Score buckets (max possible = 10):
  //   0-2  → A1
  //   3-4  → A2
  //   5-6  → B1
  //   7-8  → B2
  //   9    → C1
  //   10   → C2
  // Identical mapping ships in cefr_estimator.py.
  let cefr: CefrLevel;
  if (score >= 10) cefr = "C2";
  else if (score >= 9) cefr = "C1";
  else if (score >= 7) cefr = "B2";
  else if (score >= 5) cefr = "B1";
  else if (score >= 3) cefr = "A2";
  else cefr = "A1";

  const firstChapter =
    cefr === "B1" || cefr === "B2" || cefr === "C1" || cefr === "C2"
      ? "sherlock-bohemia"
      : cefr === "A2"
        ? "alice-wonderland"
        : "pride-and-prejudice";

  return {
    cefr,
    description: DESCRIPTION[cefr],
    score,
    confidence: Math.min(0.5 + 0.07 * score, 0.95),
    features,
    firstChapterRecommendation: firstChapter,
  };
}
