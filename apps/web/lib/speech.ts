"use client";

/**
 * Web Speech API wrapper used by the shadowing practice screen.
 * Browser-native, no API keys, no third-party endpoints.
 *
 * Supported on Chrome, Edge, Safari (with webkit prefix). Firefox falls back
 * to "unavailable" and the UI offers a "type instead" affordance.
 */

type RecognitionConstructor = new () => SpeechRecognition;

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  item(index: number): SpeechRecognitionResultLike;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternativeLike;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

declare global {
  interface SpeechRecognition extends EventTarget {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    maxAlternatives: number;
    start(): void;
    stop(): void;
    abort(): void;
    onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEventLike) => unknown) | null;
    onerror: ((this: SpeechRecognition, ev: { error: string }) => unknown) | null;
    onend: ((this: SpeechRecognition, ev: Event) => unknown) | null;
    onstart: ((this: SpeechRecognition, ev: Event) => unknown) | null;
  }

  interface Window {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  }
}

export function getSpeechRecognition(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionAvailable(): boolean {
  return getSpeechRecognition() !== null;
}

export interface RecognitionHandlers {
  onInterim?: (transcript: string) => void;
  onFinal?: (transcript: string, confidence: number) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
}

export interface RecognitionHandle {
  stop: () => void;
  abort: () => void;
}

export function startRecognition(
  lang: string = "en-US",
  handlers: RecognitionHandlers = {},
): RecognitionHandle | null {
  const Ctor = getSpeechRecognition();
  if (!Ctor) {
    handlers.onError?.("unavailable");
    return null;
  }
  const rec = new Ctor();
  rec.lang = lang;
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  rec.onresult = (ev) => {
    let interim = "";
    let final = "";
    let finalConfidence = 0;
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const result = ev.results[i];
      const alt = result[0];
      if (result.isFinal) {
        final += alt.transcript;
        finalConfidence = Math.max(finalConfidence, alt.confidence ?? 0);
      } else {
        interim += alt.transcript;
      }
    }
    if (interim) handlers.onInterim?.(interim.trim());
    if (final) handlers.onFinal?.(final.trim(), finalConfidence || 0.7);
  };
  rec.onerror = (ev) => handlers.onError?.(ev.error);
  rec.onend = () => handlers.onEnd?.();

  try {
    rec.start();
  } catch (e) {
    handlers.onError?.(e instanceof Error ? e.message : String(e));
    return null;
  }

  return {
    stop: () => {
      try {
        rec.stop();
      } catch {
        // recognition already stopped
      }
    },
    abort: () => {
      try {
        rec.abort();
      } catch {
        // already aborted
      }
    },
  };
}

// ----- Word-level scoring ------------------------------------------------

const NORMALIZE = /[^\p{L}\p{N}'’]+/gu;

const tokenize = (s: string): string[] =>
  s
    .toLowerCase()
    .replace(NORMALIZE, " ")
    .split(/\s+/)
    .filter(Boolean);

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp: number[] = Array(b.length + 1)
    .fill(0)
    .map((_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] =
        a[i - 1] === b[j - 1]
          ? prev
          : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[b.length];
}

export interface WordMatch {
  word: string;
  ok: boolean;
  /** 0..1 — 1 = perfect, 0 = no match found */
  similarity: number;
}

/**
 * Greedy alignment of the recognized transcript against the expected line.
 * For each expected token, find the closest unconsumed recognized token within
 * a lookahead window. ok = true when normalized edit distance <= 0.25.
 *
 * The window is sized proportionally to the expected line length (min 8) so a
 * learner who inserts disfluencies ("uh, it is...") doesn't drop out of the
 * search range and collapse alignment to zero on the rest of the line.
 */
export function alignWords(expected: string, recognized: string): {
  matches: WordMatch[];
  scorePct: number;
} {
  const exp = tokenize(expected);
  const rec = tokenize(recognized);
  const used = new Array(rec.length).fill(false);
  const windowSize = Math.max(8, Math.ceil(exp.length / 2));

  const matches: WordMatch[] = exp.map((w) => {
    let bestIdx = -1;
    let bestScore = 0;
    const start = Math.max(0, lastConsumed(used) - 1);
    const end = Math.min(rec.length, start + windowSize);
    for (let j = start; j < end; j++) {
      if (used[j]) continue;
      const dist = levenshtein(w, rec[j]);
      const denom = Math.max(w.length, rec[j].length);
      const sim = denom === 0 ? 0 : 1 - dist / denom;
      if (sim > bestScore) {
        bestScore = sim;
        bestIdx = j;
      }
    }
    if (bestIdx >= 0) used[bestIdx] = true;
    return {
      word: w,
      ok: bestScore >= 0.75,
      similarity: bestScore,
    };
  });

  const okCount = matches.filter((m) => m.ok).length;
  const scorePct = matches.length === 0 ? 0 : Math.round((okCount / matches.length) * 100);
  return { matches, scorePct };
}

function lastConsumed(used: boolean[]): number {
  for (let i = used.length - 1; i >= 0; i--) {
    if (used[i]) return i + 1;
  }
  return 0;
}
