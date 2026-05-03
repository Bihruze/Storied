"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface VocabEntry {
  id: string;
  word: string;
  ipa: string;
  pos: string;
  translation: string;
  example: string;
  // SM-2 spaced repetition fields
  easiness: number;
  repetition: number;
  intervalDays: number;
  dueAt: number; // ms timestamp
  state: "new" | "learning" | "familiar" | "mastered" | "struggling";
  addedAt: number;
}

interface VocabState {
  entries: Record<string, VocabEntry>;
  saveWord: (entry: Omit<VocabEntry, "easiness" | "repetition" | "intervalDays" | "dueAt" | "state" | "addedAt">) => void;
  removeWord: (id: string) => void;
  reviewCard: (id: string, quality: 0 | 1 | 2 | 3 | 4 | 5) => void;
  dueQueue: () => VocabEntry[];
  savedInChapter: (chapterId: string) => VocabEntry[];
}

import { sm2Update } from "@/lib/sm2";

export const useVocabStore = create<VocabState>()(
  persist(
    (set, get) => ({
      entries: {},
      saveWord: (entry) => {
        set((s) => {
          if (s.entries[entry.id]) return s;
          const now = Date.now();
          return {
            entries: {
              ...s.entries,
              [entry.id]: {
                ...entry,
                easiness: 2.5,
                repetition: 0,
                intervalDays: 0,
                dueAt: now,
                state: "new",
                addedAt: now,
              },
            },
          };
        });
      },
      removeWord: (id) => {
        set((s) => {
          const next = { ...s.entries };
          delete next[id];
          return { entries: next };
        });
      },
      reviewCard: (id, quality) => {
        set((s) => {
          const card = s.entries[id];
          if (!card) return s;
          const next = sm2Update(card, quality);
          return { entries: { ...s.entries, [id]: { ...card, ...next } } };
        });
      },
      dueQueue: () => {
        const now = Date.now();
        return Object.values(get().entries)
          .filter((e) => e.dueAt <= now)
          .sort((a, b) => a.dueAt - b.dueAt);
      },
      savedInChapter: (chapterId) =>
        Object.values(get().entries).filter((e) => e.id.startsWith(`${chapterId}:`)),
    }),
    {
      name: "storied-vocab",
      version: 1,
      migrate: (persistedState, fromVersion) => {
        // v0 → v1: pre-versioned shape is identical to v1 in practice. We
        // still walk every stored entry and back-fill any missing field so
        // a partial legacy entry can't crash the SM-2 update path. Future
        // shape changes can extend this block.
        const s = (persistedState ?? {}) as { entries?: Record<string, Partial<VocabEntry>> };
        if (fromVersion < 1) {
          const now = Date.now();
          const entries: Record<string, VocabEntry> = {};
          for (const [id, e] of Object.entries(s.entries ?? {})) {
            entries[id] = {
              id: e.id ?? id,
              word: e.word ?? "",
              ipa: e.ipa ?? "",
              pos: e.pos ?? "",
              translation: e.translation ?? "",
              example: e.example ?? "",
              easiness: e.easiness ?? 2.5,
              repetition: e.repetition ?? 0,
              intervalDays: e.intervalDays ?? 0,
              dueAt: e.dueAt ?? now,
              state: e.state ?? "new",
              addedAt: e.addedAt ?? now,
            };
          }
          return { entries } as Pick<VocabState, "entries">;
        }
        return s as Pick<VocabState, "entries">;
      },
    },
  ),
);
