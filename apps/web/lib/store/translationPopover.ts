"use client";

import { create } from "zustand";

interface TranslationPopoverState {
  open: boolean;
  word: string;
  /** A virtual anchor rectangle used by Radix Popover to position content */
  anchorRect: DOMRect | null;
  /** ChapterId the word was looked up from. Scopes the lexicon `id` so the
   *  same word saved from two different chapters becomes two distinct cards
   *  (different example sentences, different SM-2 progress). */
  chapterId: string | null;
  show: (word: string, rect: DOMRect, chapterId?: string | null) => void;
  close: () => void;
}

export const useTranslationPopover = create<TranslationPopoverState>((set) => ({
  open: false,
  word: "",
  anchorRect: null,
  chapterId: null,
  show: (word, anchorRect, chapterId = null) =>
    set({ open: true, word, anchorRect, chapterId }),
  close: () => set({ open: false }),
}));
