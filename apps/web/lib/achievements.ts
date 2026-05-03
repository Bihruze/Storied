/**
 * Achievement registry — small badges the learner unlocks as they progress.
 * Earned status is derived from the persisted Zustand stores at render time;
 * unlocking is observational, not stored separately.
 */

import type { VocabEntry } from "@/lib/store/vocab";
import type { TutorLogEntry } from "@/lib/store/tutorLog";
import type { AgentEvent } from "@/lib/store/agentActivity";

export interface AchievementContext {
  streak: number;
  readDaysCount: number;
  vocab: VocabEntry[];
  tutorEntries: TutorLogEntry[];
  agentEvents: AgentEvent[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name
  tier: "bronze" | "silver" | "gold";
  earned: (ctx: AchievementContext) => { earned: boolean; progress?: number; goal?: number };
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-read",
    title: "First Read",
    description: "Open your first chapter.",
    icon: "BookOpen",
    tier: "bronze",
    earned: (c) => ({ earned: c.readDaysCount > 0 || c.agentEvents.some((e) => e.kind === "chapter-open") }),
  },
  {
    id: "wordsmith-10",
    title: "Wordsmith",
    description: "Save 10 words to your lexicon.",
    icon: "Bookmark",
    tier: "bronze",
    earned: (c) => {
      const n = c.vocab.length;
      return { earned: n >= 10, progress: Math.min(n, 10), goal: 10 };
    },
  },
  {
    id: "polyglot-50",
    title: "Polyglot Path",
    description: "Save 50 words to your lexicon.",
    icon: "Library",
    tier: "silver",
    earned: (c) => {
      const n = c.vocab.length;
      return { earned: n >= 50, progress: Math.min(n, 50), goal: 50 };
    },
  },
  {
    id: "polyglot-200",
    title: "Lexicographer",
    description: "Save 200 words to your lexicon.",
    icon: "Crown",
    tier: "gold",
    earned: (c) => {
      const n = c.vocab.length;
      return { earned: n >= 200, progress: Math.min(n, 200), goal: 200 };
    },
  },
  {
    id: "steady-reader-3",
    title: "Steady Reader",
    description: "Maintain a 3-day reading streak.",
    icon: "Flame",
    tier: "bronze",
    earned: (c) => ({
      earned: c.streak >= 3,
      progress: Math.min(c.streak, 3),
      goal: 3,
    }),
  },
  {
    id: "devoted-7",
    title: "Devoted Scholar",
    description: "Maintain a 7-day reading streak.",
    icon: "Flame",
    tier: "silver",
    earned: (c) => ({
      earned: c.streak >= 7,
      progress: Math.min(c.streak, 7),
      goal: 7,
    }),
  },
  {
    id: "marathon-30",
    title: "Marathon Reader",
    description: "Maintain a 30-day reading streak.",
    icon: "Flame",
    tier: "gold",
    earned: (c) => ({
      earned: c.streak >= 30,
      progress: Math.min(c.streak, 30),
      goal: 30,
    }),
  },
  {
    id: "watson-apprentice",
    title: "Watson's Apprentice",
    description: "Receive 5 in-character corrections.",
    icon: "Sparkles",
    tier: "bronze",
    earned: (c) => {
      const n = c.tutorEntries.length;
      return { earned: n >= 5, progress: Math.min(n, 5), goal: 5 };
    },
  },
  {
    id: "voice-of-watson",
    title: "Voice of Watson",
    description: "Submit 10 character replies.",
    icon: "MessageSquareQuote",
    tier: "silver",
    earned: (c) => {
      const replies = c.agentEvents.filter((e) => e.kind === "tutor-correction").length;
      return { earned: replies >= 10, progress: Math.min(replies, 10), goal: 10 };
    },
  },
  {
    id: "quizmaster",
    title: "Quizmaster",
    description: "Pass 3 chapter comprehension quizzes.",
    icon: "GraduationCap",
    tier: "silver",
    earned: (c) => {
      const passes = c.agentEvents.filter(
        (e) => e.kind === "self-improvement" && /Comprehension quiz/.test(e.summary),
      ).length;
      return { earned: passes >= 3, progress: Math.min(passes, 3), goal: 3 };
    },
  },
  {
    id: "polyhistor",
    title: "Polyhistor",
    description: "Open chapters from 3 different stories.",
    icon: "Library",
    tier: "silver",
    earned: (c) => {
      const books = new Set(
        c.agentEvents
          .filter((e) => e.kind === "chapter-open")
          .map((e) => e.detail?.split(" • ")[0])
          .filter(Boolean),
      );
      return {
        earned: books.size >= 3,
        progress: Math.min(books.size, 3),
        goal: 3,
      };
    },
  },
  {
    id: "polyglot-listener",
    title: "Listening Ear",
    description: "Switch the chapter level at least once while reading.",
    icon: "Headphones",
    tier: "bronze",
    earned: (c) => ({
      earned: c.agentEvents.some((e) => e.kind === "level-change"),
    }),
  },
];

export function computeAchievements(ctx: AchievementContext): Array<{
  achievement: Achievement;
  earned: boolean;
  progress?: number;
  goal?: number;
}> {
  return ACHIEVEMENTS.map((achievement) => {
    const r = achievement.earned(ctx);
    return { achievement, ...r };
  });
}
