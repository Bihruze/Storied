"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface TutorShadowAsideProps {
  /** A single in-character correction triggered when the learner makes a tracked transfer error */
  correction: {
    character: string;
    snippet: string;
    explanation: string;
  };
  /** Whether to start visible. In production, the agent toggles this based on the learner's last response. */
  defaultVisible?: boolean;
}

export function TutorShadowAside({ correction, defaultVisible = true }: TutorShadowAsideProps) {
  const t = useTranslations("reading");
  const [visible, setVisible] = useState(defaultVisible);

  if (!visible) return null;

  return (
    <aside
      className={cn(
        "my-lg rounded-lg border-l-4 border-primary bg-primary-container/15 p-lg",
        "motion-safe:animate-fade-in-up"
      )}
      role="status"
      aria-live="polite"
      aria-label={t("tutorAside")}
    >
      <div className="flex items-start gap-md">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container/40">
          <Sparkles size={16} className="text-primary" />
        </div>
        <div className="flex-1">
          <p className="mb-1 font-ui-label text-[11px] font-bold uppercase tracking-widest text-primary">
            {correction.character} pauses
          </p>
          <p className="mb-2 font-reading-body text-base italic text-on-surface">
            “{correction.snippet}”
          </p>
          <p className="font-caption text-caption text-on-surface-variant">
            {correction.explanation}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setVisible(false)}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
          aria-label={t("tutorDismiss")}
        >
          <X size={16} />
        </button>
      </div>
    </aside>
  );
}
