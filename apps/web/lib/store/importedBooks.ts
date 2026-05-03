"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Paragraph } from "@/components/reading/ChapterContent";

export interface ImportedBook {
  /** Local stable id (synthetic) — used in the route /reading/imported/[id]. */
  id: string;
  gutenbergId: number;
  title: string;
  authors: string[];
  languages: string[];
  cefr: string;
  chapterTitle: string;
  paragraphs: Paragraph[];
  /** Which provider rewrote this draft. "raw" = unmodified Gutenberg slice. */
  provenance: "kimi" | "gemini" | "raw";
  importedAt: number;
}

interface ImportedBooksState {
  items: ImportedBook[];
  add: (
    input: Omit<ImportedBook, "id" | "importedAt">,
  ) => ImportedBook;
  remove: (id: string) => void;
  clear: () => void;
  byId: (id: string) => ImportedBook | undefined;
}

export const useImportedBooksStore = create<ImportedBooksState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (input) => {
        const created: ImportedBook = {
          ...input,
          id: `imp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          importedAt: Date.now(),
        };
        set((s) => ({ items: [created, ...s.items].slice(0, 20) }));
        return created;
      },
      remove: (id) => set((s) => ({ items: s.items.filter((b) => b.id !== id) })),
      clear: () => set({ items: [] }),
      byId: (id) => get().items.find((b) => b.id === id),
    }),
    { name: "storied-imported-books", version: 1 },
  ),
);
