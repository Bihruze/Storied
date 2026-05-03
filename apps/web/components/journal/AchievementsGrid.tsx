"use client";

import { useMemo } from "react";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Trophy, Lock } from "lucide-react";
import { useProfileStore } from "@/lib/store/profile";
import { useVocabStore } from "@/lib/store/vocab";
import { useTutorLogStore } from "@/lib/store/tutorLog";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { computeAchievements } from "@/lib/achievements";
import { cn } from "@/lib/utils";

const TIER_STYLE = {
  bronze: { bg: "bg-primary-container/30", ring: "ring-primary-container", text: "text-primary" },
  silver: { bg: "bg-secondary-container/40", ring: "ring-secondary", text: "text-secondary" },
  gold: { bg: "bg-tertiary-container/40", ring: "ring-tertiary", text: "text-tertiary" },
} as const;

export function AchievementsGrid() {
  const streak = useProfileStore((s) => s.streak);
  const readDays = useProfileStore((s) => s.readDays);
  const vocabEntries = useVocabStore((s) => s.entries);
  const tutorEntries = useTutorLogStore((s) => s.entries);
  const agentEvents = useAgentActivityStore((s) => s.events);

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

  const earnedCount = computed.filter((c) => c.earned).length;

  return (
    <section className="rounded-lg border border-outline-variant bg-surface-container-lowest p-lg">
      <div className="mb-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container/40 text-primary">
            <Trophy size={18} />
          </div>
          <div>
            <h3 className="font-h2 text-h2 text-on-surface">Achievements</h3>
            <p className="font-caption text-caption text-on-surface-variant">
              Quiet milestones, earned by reading.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-primary-container/30 px-3 py-1 font-technical text-[11px] font-bold uppercase tracking-widest text-primary">
          {earnedCount} / {computed.length}
        </span>
      </div>

      <ul className="grid grid-cols-2 gap-md sm:grid-cols-3 md:grid-cols-4">
        {computed.map(({ achievement: a, earned, progress, goal }) => {
          const Icon =
            ((Icons as unknown as Record<string, LucideIcon>)[a.icon] as LucideIcon) ??
            (Icons.Award as LucideIcon);
          const tier = TIER_STYLE[a.tier];
          const pct = goal ? Math.round(((progress ?? 0) / goal) * 100) : 0;
          return (
            <li
              key={a.id}
              className={cn(
                "rounded-lg border p-md transition-all",
                earned
                  ? `border-outline-variant ${tier.bg} shadow-soft`
                  : "border-dashed border-outline-variant bg-surface-container-low/40 opacity-70",
              )}
            >
              <div className="mb-2 flex items-center justify-between">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full",
                    earned
                      ? `bg-surface-container-lowest ring-2 ${tier.ring} ${tier.text}`
                      : "bg-surface-container text-on-surface-variant",
                  )}
                >
                  {earned ? <Icon size={16} /> : <Lock size={14} />}
                </div>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-technical text-[9px] font-bold uppercase tracking-widest",
                    earned
                      ? `${tier.bg} ${tier.text}`
                      : "bg-surface-container text-on-surface-variant",
                  )}
                >
                  {a.tier}
                </span>
              </div>
              <p
                className={cn(
                  "mb-0.5 font-ui-label text-ui-label font-bold",
                  earned ? "text-on-surface" : "text-on-surface-variant",
                )}
              >
                {a.title}
              </p>
              <p className="font-caption text-[11px] text-on-surface-variant">
                {a.description}
              </p>
              {goal !== undefined && !earned && (
                <div className="mt-2">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-outline-variant">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-right font-technical text-[10px] text-on-surface-variant">
                    {progress ?? 0} / {goal}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
