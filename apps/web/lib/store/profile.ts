"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type VoicePreference =
  | "male-uk"
  | "female-uk"
  | "male-us"
  | "female-us"
  | "default";

export type ThemePreference = "system" | "light" | "dark";

export interface ReadingSession {
  /** ISO date YYYY-MM-DD when the session occurred */
  date: string;
  /** Minutes of reading time */
  minutes: number;
}

interface ProfileState {
  cefr: CefrLevel;
  description: string;
  hasOnboarded: boolean;
  l1: string; // ISO 639-1
  streak: number;
  /** ISO date (YYYY-MM-DD) of the last day the learner opened a chapter */
  lastReadDate: string | null;
  /** Last 60 days of read dates (ISO YYYY-MM-DD), oldest first */
  readDays: string[];
  /** Daily reading goal — number of chapter-opens that count as today's quota */
  dailyGoal: number;
  voicePreference: VoicePreference;
  theme: ThemePreference;
  /** Last 60 days of measured reading sessions, oldest first */
  sessions: ReadingSession[];
  /** Last book the learner opened — drives the Library "Continue Chapter" hero */
  lastBookId: string | null;
  /** Last chapter number opened in lastBookId */
  lastChapterNumber: number | null;
  /** Persisted reading font size, in px */
  readingFontSize: number;
  /** Timestamp (ms) when the user accepted the mic capture disclaimer */
  micConsentAt: number | null;
  /** Per-chapter scroll position (px) for resume-where-you-left-off. Keys
   *  are `${bookId}:${chapterNumber}`. */
  lastScrollByChapter: Record<string, number>;
  /** Per-chapter SpeechSynthesis char index so re-opening a chapter resumes
   *  the audio near where the learner stopped. Same key shape as scroll. */
  lastAudioCharByChapter: Record<string, number>;
  /** Per-chapter comprehension quiz score history. */
  quizScores: Record<string, { correct: number; total: number; at: number }>;
  /** True once the learner dismisses the Library "what you can do" showcase
   *  card. Persists so a returning user is not re-greeted every visit. */
  featureShowcaseDismissed: boolean;
  completeOnboarding: (data: { cefr: CefrLevel; description: string }) => void;
  setLevel: (cefr: CefrLevel, description: string) => void;
  setVoicePreference: (v: VoicePreference) => void;
  setTheme: (t: ThemePreference) => void;
  setL1: (l1: string) => void;
  setDailyGoal: (n: number) => void;
  registerSession: () => void;
  /** Append measured minutes to the current day's session */
  appendSessionMinutes: (minutes: number) => void;
  /** Mark a book as the most-recently-opened (drives "Continue Chapter") */
  setLastBook: (bookId: string, chapterNumber: number) => void;
  setReadingFontSize: (px: number) => void;
  acceptMicConsent: () => void;
  setChapterScroll: (chapterKey: string, scrollTop: number) => void;
  setChapterAudioChar: (chapterKey: string, charIndex: number) => void;
  recordQuizScore: (chapterId: string, correct: number, total: number) => void;
  dismissFeatureShowcase: () => void;
  restoreFeatureShowcase: () => void;
  reset: () => void;
}

const todayIso = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const yesterdayIso = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      // Fresh-install defaults. Values become real after onboarding +
      // first session — nothing here pretends to be earned progress.
      cefr: "A2",
      description: "New scholar",
      hasOnboarded: false,
      l1: "tr",
      streak: 0,
      lastReadDate: null,
      readDays: [],
      dailyGoal: 1,
      voicePreference: "male-uk",
      theme: "system",
      sessions: [],
      lastBookId: null,
      lastChapterNumber: null,
      readingFontSize: 18,
      micConsentAt: null,
      lastScrollByChapter: {},
      lastAudioCharByChapter: {},
      quizScores: {},
      featureShowcaseDismissed: false,
      completeOnboarding: ({ cefr, description }) =>
        set({ cefr, description, hasOnboarded: true }),
      setLevel: (cefr, description) => set({ cefr, description }),
      setVoicePreference: (v) => set({ voicePreference: v }),
      setTheme: (t) => set({ theme: t }),
      setL1: (l1) => set({ l1 }),
      setDailyGoal: (n) => set({ dailyGoal: Math.max(1, Math.min(10, Math.round(n))) }),
      registerSession: () => {
        set((s) => {
          const today = todayIso();
          if (s.lastReadDate === today) return s;
          const continuing = s.lastReadDate === yesterdayIso();
          const readDays = Array.from(new Set([...s.readDays, today])).slice(-60);
          // First session ever: streak becomes 1.
          // Continuing yesterday: streak += 1.
          // Otherwise (gap): streak resets to 1.
          const nextStreak = continuing ? s.streak + 1 : 1;
          return {
            ...s,
            streak: nextStreak,
            lastReadDate: today,
            readDays,
          };
        });
      },
      appendSessionMinutes: (minutes) => {
        if (!Number.isFinite(minutes) || minutes <= 0) return;
        set((s) => {
          const today = todayIso();
          const next = [...s.sessions];
          // Merge into today's row if it exists; append otherwise.
          const last = next[next.length - 1];
          if (last && last.date === today) {
            next[next.length - 1] = { date: today, minutes: last.minutes + minutes };
          } else {
            next.push({ date: today, minutes });
          }
          return { ...s, sessions: next.slice(-60) };
        });
      },
      setLastBook: (bookId, chapterNumber) =>
        set({ lastBookId: bookId, lastChapterNumber: chapterNumber }),
      setReadingFontSize: (px) =>
        set({ readingFontSize: Math.max(14, Math.min(28, Math.round(px))) }),
      acceptMicConsent: () => set({ micConsentAt: Date.now() }),
      setChapterScroll: (chapterKey, scrollTop) =>
        set((s) => ({
          lastScrollByChapter: {
            ...s.lastScrollByChapter,
            [chapterKey]: Math.max(0, Math.round(scrollTop)),
          },
        })),
      setChapterAudioChar: (chapterKey, charIndex) =>
        set((s) => ({
          lastAudioCharByChapter: {
            ...s.lastAudioCharByChapter,
            [chapterKey]: Math.max(0, Math.round(charIndex)),
          },
        })),
      recordQuizScore: (chapterId, correct, total) =>
        set((s) => ({
          quizScores: {
            ...s.quizScores,
            [chapterId]: { correct, total, at: Date.now() },
          },
        })),
      dismissFeatureShowcase: () => set({ featureShowcaseDismissed: true }),
      restoreFeatureShowcase: () => set({ featureShowcaseDismissed: false }),
      reset: () =>
        set({
          cefr: "A2",
          description: "New scholar",
          hasOnboarded: false,
          l1: "tr",
          streak: 0,
          lastReadDate: null,
          readDays: [],
          dailyGoal: 1,
          voicePreference: "male-uk",
          theme: "system",
          sessions: [],
          lastBookId: null,
          lastChapterNumber: null,
          readingFontSize: 18,
          micConsentAt: null,
          lastScrollByChapter: {},
          lastAudioCharByChapter: {},
          quizScores: {},
          featureShowcaseDismissed: false,
        }),
    }),
    {
      name: "storied-profile",
      version: 3,
      migrate: (persistedState, _fromVersion) => {
        // Defaults-merge every field on every migration so an old store
        // missing ANY key — whether it's a v3 addition (scroll/audio
        // resume, quiz scores) or a v2 / pre-versioned one — doesn't
        // surface as `undefined` and crash a downstream selector.
        const s = (persistedState ?? {}) as Partial<ProfileState>;
        return {
          cefr: s.cefr ?? "A2",
          description: s.description ?? "New scholar",
          hasOnboarded: s.hasOnboarded ?? false,
          l1: s.l1 ?? "tr",
          streak: s.streak ?? 0,
          lastReadDate: s.lastReadDate ?? null,
          readDays: s.readDays ?? [],
          dailyGoal: s.dailyGoal ?? 1,
          voicePreference: s.voicePreference ?? "male-uk",
          theme: s.theme ?? "system",
          sessions: s.sessions ?? [],
          lastBookId: s.lastBookId ?? null,
          lastChapterNumber: s.lastChapterNumber ?? null,
          readingFontSize: s.readingFontSize ?? 18,
          micConsentAt: s.micConsentAt ?? null,
          lastScrollByChapter: s.lastScrollByChapter ?? {},
          lastAudioCharByChapter: s.lastAudioCharByChapter ?? {},
          quizScores: s.quizScores ?? {},
          featureShowcaseDismissed: s.featureShowcaseDismissed ?? false,
        } as ProfileState;
      },
    },
  ),
);
