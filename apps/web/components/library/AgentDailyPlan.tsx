"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ListChecks, Sparkles } from "lucide-react";
import { useProfileStore } from "@/lib/store/profile";
import { useTutorLogStore, countsByErrorId } from "@/lib/store/tutorLog";
import { dailyPlan, type DailyPlanResponse } from "@/lib/agent";

/**
 * Agent-generated daily plan. Calls /api/agent/daily-plan once on mount
 * with the learner's profile + weak spots + streak. Renders 3 imperatives
 * the agent is suggesting for the session. Renders nothing on first paint
 * (loading state is silent), so the static TodaysBrief carries the
 * landing experience while the agent is reaching the model.
 *
 * The fallback path of the handler returns deterministic items derived
 * from the same profile data, so this card always populates within a
 * round-trip — even with no LLM keys configured.
 */
export function AgentDailyPlan() {
  const t = useTranslations("library");
  const cefr = useProfileStore((s) => s.cefr);
  const l1 = useProfileStore((s) => s.l1);
  const streak = useProfileStore((s) => s.streak);
  const lastBookId = useProfileStore((s) => s.lastBookId);
  const tutorEntries = useTutorLogStore((s) => s.entries);

  const [plan, setPlan] = useState<DailyPlanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Top-3 weak error ids by recent frequency — keeps the prompt short
    // and grounded in actual user data instead of generic advice.
    const counts = countsByErrorId(tutorEntries);
    const weakSpots = Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([id]) => id);
    const recentBooks = lastBookId ? [lastBookId] : [];

    void dailyPlan({ cefr, l1, weakSpots, streak, recentBooks })
      .then((res) => {
        if (!cancelled) setPlan(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
        }
      });

    return () => {
      cancelled = true;
    };
    // We deliberately don't include tutorEntries here — it'd refetch every
    // time a correction lands. Fresh per page load is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cefr, l1, streak, lastBookId]);

  if (error || !plan) return null;

  return (
    <section className="mx-auto max-w-container-max px-gutter pt-md">
      <div className="rounded-xl border border-tertiary/30 bg-tertiary-container/15 p-md shadow-soft sm:p-lg">
        <header className="mb-md flex items-start gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-tertiary-container/40 text-tertiary">
            <ListChecks size={18} aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2 className="font-h2 text-lg text-on-surface">
              {t("dailyPlanHeading")}
            </h2>
            <p className="font-caption text-caption text-on-surface-variant">
              {plan.provenance === "fallback"
                ? t("dailyPlanFallbackHint")
                : t("dailyPlanLiveHint", {
                    provider:
                      plan.provenance === "gemini" ? "Gemini" : "Kimi",
                  })}
            </p>
          </div>
        </header>

        <ol className="space-y-2">
          {plan.items.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-md border border-outline-variant bg-surface-container-lowest/70 p-3"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tertiary text-on-tertiary font-technical text-[11px] font-bold">
                {item.order}
              </span>
              <div className="flex flex-col">
                <span className="font-ui-label text-ui-label text-on-surface">
                  {item.title}
                </span>
                <span className="font-caption text-caption text-on-surface-variant">
                  {item.body}
                </span>
              </div>
            </li>
          ))}
        </ol>

        {(plan.provenance === "kimi" || plan.provenance === "gemini") && (
          <p className="mt-md inline-flex items-center gap-1 font-technical text-[10px] uppercase tracking-widest text-tertiary">
            <Sparkles size={10} aria-hidden="true" />
            {t("dailyPlanLiveBadge", {
              provider: plan.provenance === "gemini" ? "Gemini" : "Kimi",
            })}
          </p>
        )}
      </div>
    </section>
  );
}
