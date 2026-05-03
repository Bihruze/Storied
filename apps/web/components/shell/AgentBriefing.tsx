"use client";

import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { agentMode } from "@/lib/agent";
import { AgentPanel } from "./AgentPanel";
import { cn } from "@/lib/utils";

export function AgentBriefing() {
  const events = useAgentActivityStore((s) => s.events);
  const unreadCount = useMemo(
    () => events.filter((e) => e.unread).length,
    [events],
  );
  // Latest event summary feeds an off-screen aria-live region so screen
  // readers hear what the agent did (CEFR change, vocab save, tutor
  // correction) without requiring the briefing panel to be open.
  const latestSummary = events[events.length - 1]?.summary ?? "";
  const [open, setOpen] = useState(false);

  const live = agentMode === "hermes";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open agent briefing${unreadCount > 0 ? ` — ${unreadCount} new` : ""}`}
        className={cn(
          "relative flex h-9 items-center gap-2 rounded-full border border-outline-variant bg-surface-container-low px-3 transition-all hover:bg-surface-container",
          unreadCount > 0 && "border-primary/40 bg-primary-container/10",
        )}
      >
        <span className="relative flex h-5 w-5 items-center justify-center">
          <Sparkles
            size={14}
            className={cn(
              "transition-colors",
              live ? "text-primary" : "text-on-surface-variant",
            )}
          />
          {live && (
            <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
              <span
                className={cn(
                  "absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75",
                  unreadCount > 0 && "animate-pulse-ring",
                )}
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-tertiary" />
            </span>
          )}
        </span>
        <span className="font-technical text-[11px] font-bold uppercase tracking-widest text-on-surface">
          Hermes
        </span>
        {unreadCount > 0 && (
          <span className="rounded-full bg-primary px-1.5 py-0.5 font-technical text-[10px] font-bold text-on-primary">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Visually-hidden live region: announces the most recent agent
          event to screen readers without interrupting sighted users. */}
      <div role="status" aria-live="polite" className="sr-only">
        {latestSummary}
      </div>

      <AgentPanel open={open} onOpenChange={setOpen} />
    </>
  );
}
