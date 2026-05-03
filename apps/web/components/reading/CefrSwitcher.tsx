"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useProfileStore, type CefrLevel } from "@/lib/store/profile";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { narrateLevelChange } from "@/lib/agent-narrator";
import { agentMode, getBackendStatus, type BackendStatus } from "@/lib/agent";
import { cn } from "@/lib/utils";

const ALL_LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

const DESCRIPTION: Record<CefrLevel, string> = {
  A1: "Beginner",
  A2: "Elementary",
  B1: "High Intermediate",
  B2: "Upper Intermediate",
  C1: "Advanced",
  C2: "Mastery",
};

interface CefrSwitcherProps {
  /**
   * The set of CEFR levels this chapter actually has distinct curated
   * content for. Levels outside this set are disabled with a tooltip,
   * unless live-rewrite mode (Kimi or Gemini) is on — in which case the
   * agent backend can rewrite to any level on demand.
   */
  availableLevels?: CefrLevel[];
}

export function CefrSwitcher({ availableLevels }: CefrSwitcherProps = {}) {
  const t = useTranslations("reading");
  const cefr = useProfileStore((s) => s.cefr);
  const setLevel = useProfileStore((s) => s.setLevel);
  const logAgent = useAgentActivityStore((s) => s.log);

  // When the backend reports that live rewriting is on, every level is
  // achievable on demand — even ones with no curated source. Re-enable the
  // disabled pills in that mode so a C1/C2 learner is not stuck looking at
  // a B1 chapter forever.
  const [liveRewrite, setLiveRewrite] = useState(false);
  useEffect(() => {
    if (agentMode !== "hermes") return;
    let cancelled = false;
    void getBackendStatus().then((s: BackendStatus | null) => {
      if (cancelled || !s) return;
      setLiveRewrite(Boolean(s.kimiRewriteLive || s.geminiRewriteLive));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      className="inline-flex flex-wrap items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low p-1"
      role="radiogroup"
      aria-label={t("cefrPrefix")}
    >
      <span className="ml-1 hidden font-ui-label text-[10px] uppercase tracking-widest text-on-surface-variant md:inline">
        {t("cefrPrefix")}
      </span>
      {ALL_LEVELS.map((level) => {
        const active = cefr === level;
        const hasDistinctContent =
          availableLevels === undefined || availableLevels.includes(level);
        const enabled = hasDistinctContent || liveRewrite;
        const tooltip = hasDistinctContent
          ? t("cefrAdaptEnabled", { level, description: DESCRIPTION[level] })
          : liveRewrite
            ? t("cefrAdaptLive", { level })
            : t("cefrAdaptDisabled", { level });
        return (
          <button
            key={level}
            type="button"
            role="radio"
            aria-checked={active}
            aria-disabled={!enabled}
            disabled={!enabled}
            onClick={() => {
              if (level === cefr) return;
              const prev = cefr;
              setLevel(level, DESCRIPTION[level]);
              logAgent(narrateLevelChange(prev, level));
            }}
            className={cn(
              "min-h-[36px] min-w-[40px] rounded-full px-2.5 py-1.5 font-ui-label text-[12px] font-bold transition-all",
              active
                ? "bg-primary text-on-primary shadow-soft"
                : enabled
                  ? hasDistinctContent
                    ? "text-on-surface-variant hover:bg-surface-container"
                    : "text-primary/80 hover:bg-primary-container/40"
                  : "cursor-not-allowed text-on-surface-variant/55",
            )}
            title={tooltip}
          >
            {level}
          </button>
        );
      })}
    </div>
  );
}
