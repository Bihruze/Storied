"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface TutorLogEntry {
  id: string;
  timestamp: number;
  utterance: string;
  errorId: string;
  category: string;
  pattern: string;
  confidence: number;
  /** The chapter/scene where it happened — useful in the journal recap */
  context?: string;
}

interface TutorLogState {
  entries: TutorLogEntry[];
  log: (entry: Omit<TutorLogEntry, "id" | "timestamp">) => void;
  clear: () => void;
}

export const useTutorLogStore = create<TutorLogState>()(
  persist(
    (set) => ({
      entries: [],
      log: (entry) =>
        set((s) => ({
          entries: [
            ...s.entries.slice(-199), // keep last 200
            {
              ...entry,
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              timestamp: Date.now(),
            },
          ],
        })),
      clear: () => set({ entries: [] }),
    }),
    {
      name: "storied-tutor-log",
      version: 1,
      migrate: (persistedState, fromVersion) => {
        const s = (persistedState ?? {}) as { entries?: TutorLogEntry[] };
        if (fromVersion < 1) {
          return { entries: s.entries ?? [] };
        }
        return s as Pick<TutorLogState, "entries">;
      },
    },
  ),
);

// Aggregate helpers — pure functions usable inside useMemo so React reference
// equality stays stable. Do NOT call these as Zustand selectors directly;
// they return a fresh object every call and would trigger render loops.
export function countsByErrorId(entries: TutorLogEntry[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of entries) out[e.errorId] = (out[e.errorId] ?? 0) + 1;
  return out;
}

export function countsByCategory(entries: TutorLogEntry[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of entries) out[e.category] = (out[e.category] ?? 0) + 1;
  return out;
}
