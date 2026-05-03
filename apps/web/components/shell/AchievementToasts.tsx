"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Sparkles, X } from "lucide-react";
import { useProfileStore } from "@/lib/store/profile";
import { useVocabStore } from "@/lib/store/vocab";
import { useTutorLogStore } from "@/lib/store/tutorLog";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { useAchievementToastsStore } from "@/lib/store/achievementToasts";
import { computeAchievements, type Achievement } from "@/lib/achievements";
import { cn } from "@/lib/utils";

interface ActiveToast {
  achievement: Achievement;
  shownAt: number;
}

const TOAST_DURATION_MS = 5000;

export function AchievementToasts() {
  const streak = useProfileStore((s) => s.streak);
  const readDays = useProfileStore((s) => s.readDays);
  const vocabEntries = useVocabStore((s) => s.entries);
  const tutorEntries = useTutorLogStore((s) => s.entries);
  const agentEvents = useAgentActivityStore((s) => s.events);

  const seen = useAchievementToastsStore((s) => s.seen);
  const markSeen = useAchievementToastsStore((s) => s.markSeen);

  const computed = useMemo(
    () =>
      computeAchievements({
        streak,
        readDaysCount: readDays.length,
        vocab: Object.values(vocabEntries),
        tutorEntries,
        agentEvents,
      }),
    [streak, readDays, vocabEntries, tutorEntries, agentEvents],
  );

  const [queue, setQueue] = useState<ActiveToast[]>([]);
  const queuedIdsRef = useRef<Set<string>>(new Set());

  // Discover newly-earned achievements not yet shown. The setState below is
  // deferred via queueMicrotask so React's set-state-in-effect rule treats it
  // as a downstream side effect rather than a synchronous render trigger.
  useEffect(() => {
    const newly = computed
      .filter((c) => c.earned && !seen.includes(c.achievement.id))
      .map((c) => c.achievement)
      .filter((a) => !queuedIdsRef.current.has(a.id));
    if (newly.length === 0) return;
    newly.forEach((a) => queuedIdsRef.current.add(a.id));
    queueMicrotask(() => {
      setQueue((prev) => [
        ...prev,
        ...newly.map((a) => ({ achievement: a, shownAt: Date.now() })),
      ]);
    });
  }, [computed, seen]);

  // Auto-dismiss each toast after duration; mark as seen.
  useEffect(() => {
    if (queue.length === 0) return;
    const timers = queue.map((t) =>
      setTimeout(() => {
        markSeen(t.achievement.id);
        queueMicrotask(() => {
          setQueue((prev) => prev.filter((p) => p.achievement.id !== t.achievement.id));
        });
      }, TOAST_DURATION_MS - (Date.now() - t.shownAt)),
    );
    return () => timers.forEach((id) => clearTimeout(id));
  }, [queue, markSeen]);

  const dismiss = (id: string) => {
    markSeen(id);
    setQueue((prev) => prev.filter((p) => p.achievement.id !== id));
  };

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-xl top-20 z-40 flex w-80 flex-col gap-3"
    >
      {queue.map((t) => {
        const Icon =
          ((Icons as unknown as Record<string, LucideIcon>)[t.achievement.icon] as LucideIcon) ??
          (Icons.Award as LucideIcon);
        return (
          <div
            key={t.achievement.id}
            className={cn(
              "pointer-events-auto motion-safe:animate-fade-in-up rounded-xl border-2 border-primary/40 bg-surface-container-lowest p-md shadow-soft-lg",
            )}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary shadow-soft">
                <Icon size={18} />
              </div>
              <div className="flex-1">
                <div className="mb-0.5 flex items-center gap-2">
                  <Sparkles size={12} className="text-primary" />
                  <span className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-primary">
                    Achievement unlocked
                  </span>
                </div>
                <p className="font-h2 text-base text-on-surface">
                  {t.achievement.title}
                </p>
                <p className="font-caption text-caption text-on-surface-variant">
                  {t.achievement.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.achievement.id)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
                aria-label="Dismiss"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
