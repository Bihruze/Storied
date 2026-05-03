"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Paragraph } from "@/components/reading/ChapterContent";

export interface GeneratedChapter {
  id: string;
  bookId: string;
  basedOnChapter: number;
  title: string;
  cefr: string;
  paragraphs: Paragraph[];
  provenance: "kimi" | "gemini" | "mock";
  generatedAt: number;
}

interface GeneratedChaptersState {
  chapters: GeneratedChapter[];
  add: (chapter: Omit<GeneratedChapter, "id" | "generatedAt">) => GeneratedChapter;
  remove: (id: string) => void;
  clear: () => void;
  forBook: (bookId: string) => GeneratedChapter[];
}

export const useGeneratedChaptersStore = create<GeneratedChaptersState>()(
  persist(
    (set, get) => ({
      chapters: [],
      add: (input) => {
        const created: GeneratedChapter = {
          ...input,
          id: `gen-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          generatedAt: Date.now(),
        };
        set((s) => ({ chapters: [...s.chapters, created].slice(-30) }));
        return created;
      },
      remove: (id) =>
        set((s) => ({ chapters: s.chapters.filter((c) => c.id !== id) })),
      clear: () => set({ chapters: [] }),
      forBook: (bookId) =>
        get().chapters.filter((c) => c.bookId === bookId),
    }),
    { name: "storied-generated-chapters", version: 1 },
  ),
);
