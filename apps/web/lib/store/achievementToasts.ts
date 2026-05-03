"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AchievementToastsState {
  /** IDs the learner has already seen a toast for. Persisted to localStorage. */
  seen: string[];
  markSeen: (id: string) => void;
  reset: () => void;
}

export const useAchievementToastsStore = create<AchievementToastsState>()(
  persist(
    (set) => ({
      seen: [],
      markSeen: (id) =>
        set((s) => (s.seen.includes(id) ? s : { seen: [...s.seen, id] })),
      reset: () => set({ seen: [] }),
    }),
    { name: "storied-achievement-toasts" },
  ),
);
