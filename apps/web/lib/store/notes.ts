"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ParagraphNote {
  id: string;
  chapterId: string;
  paragraphIndex: number;
  text: string;
  createdAt: number;
}

interface NotesState {
  notes: ParagraphNote[];
  add: (chapterId: string, paragraphIndex: number, text: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  forChapter: (chapterId: string) => ParagraphNote[];
}

export const useNotesStore = create<NotesState>()(
  persist(
    (set, get) => ({
      notes: [],
      add: (chapterId, paragraphIndex, text) =>
        set((s) => ({
          notes: [
            ...s.notes,
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              chapterId,
              paragraphIndex,
              text,
              createdAt: Date.now(),
            },
          ],
        })),
      remove: (id) =>
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),
      clear: () => set({ notes: [] }),
      forChapter: (chapterId) =>
        get().notes.filter((n) => n.chapterId === chapterId),
    }),
    { name: "storied-notes", version: 1 },
  ),
);
