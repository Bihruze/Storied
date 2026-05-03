"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AgentEventKind =
  | "chapter-open"
  | "tutor-correction"
  | "vocab-save"
  | "level-change"
  | "streak-grow"
  | "self-improvement"
  | "rewriter-call"
  | "tts-render";

export interface AgentEvent {
  id: string;
  kind: AgentEventKind;
  timestamp: number;
  /** A short narrator-voice summary, e.g. "Sherlock noticed an article omission" */
  summary: string;
  /** Optional secondary detail line */
  detail?: string;
  /** Action the agent took as a result, voiced as the agent itself */
  action?: string;
  unread: boolean;
}

interface AgentActivityState {
  events: AgentEvent[];
  log: (event: Omit<AgentEvent, "id" | "timestamp" | "unread">) => void;
  markAllRead: () => void;
  clear: () => void;
}

export const useAgentActivityStore = create<AgentActivityState>()(
  persist(
    (set) => ({
      events: [],
      log: (event) =>
        set((s) => {
          // Deduplicate identical events fired within 2 seconds (e.g. effect double-runs)
          const now = Date.now();
          const dup = s.events.find(
            (e) =>
              e.kind === event.kind &&
              e.summary === event.summary &&
              now - e.timestamp < 2000,
          );
          if (dup) return s;
          return {
            events: [
              ...s.events.slice(-149),
              {
                ...event,
                id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
                timestamp: now,
                unread: true,
              },
            ],
          };
        }),
      markAllRead: () =>
        set((s) => ({
          events: s.events.map((e) => ({ ...e, unread: false })),
        })),
      clear: () => set({ events: [] }),
    }),
    { name: "storied-agent-activity" },
  ),
);
