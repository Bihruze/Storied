"use client";

import { useMemo } from "react";
import { Sparkles, X, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAgentActivityStore, type AgentEvent } from "@/lib/store/agentActivity";
import { eventIcon } from "@/lib/agent-narrator";
import { agentMode } from "@/lib/agent";
import { cn } from "@/lib/utils";

interface AgentPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AgentPanel({ open, onOpenChange }: AgentPanelProps) {
  const events = useAgentActivityStore((s) => s.events);
  const markAllRead = useAgentActivityStore((s) => s.markAllRead);
  const clear = useAgentActivityStore((s) => s.clear);

  // Most recent first
  const ordered = useMemo(() => [...events].reverse(), [events]);
  const unreadCount = useMemo(() => events.filter((e) => e.unread).length, [events]);

  const grouped = useMemo(() => groupByDay(ordered), [ordered]);

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) markAllRead();
        onOpenChange(o);
      }}
    >
      <DialogContent
        className="fixed left-auto right-0 top-0 h-full max-h-screen w-full max-w-md translate-x-0 translate-y-0 rounded-none border-l border-outline-variant p-0 sm:max-w-md"
      >
        <DialogTitle className="sr-only">Agent activity</DialogTitle>
        <DialogDescription className="sr-only">
          What Hermes has been doing in your session.
        </DialogDescription>

        <header className="flex items-start justify-between border-b border-outline-variant p-lg">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-on-primary shadow-soft">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="font-h2 text-lg text-on-surface">Hermes</h2>
              <p className="font-caption text-caption text-on-surface-variant">
                {agentMode === "hermes"
                  ? `Live • ${events.length} ${events.length === 1 ? "event" : "events"} this session`
                  : "Mock mode • events still recorded locally"}
              </p>
            </div>
          </div>
          <DialogClose asChild>
            <button
              type="button"
              className="rounded-md p-1 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </DialogClose>
        </header>

        <div className="flex flex-1 flex-col overflow-hidden">
          {events.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-lg py-12 text-center">
              <div className="mb-md flex h-12 w-12 items-center justify-center rounded-full bg-primary-container/30 text-primary">
                <Sparkles size={20} />
              </div>
              <h3 className="mb-2 font-h2 text-lg text-on-surface">
                No activity yet
              </h3>
              <p className="max-w-xs font-reading-body text-base italic text-on-surface-variant">
                Open a chapter, save a word, or reply to Watson — I&apos;ll log
                what I notice here.
              </p>
            </div>
          ) : (
            <ul className="flex-1 space-y-md overflow-y-auto px-lg py-md">
              {grouped.map(([day, dayEvents]) => (
                <li key={day}>
                  <p className="mb-2 font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/70">
                    {day}
                  </p>
                  <ul className="space-y-2">
                    {dayEvents.map((e) => (
                      <EventRow key={e.id} event={e} />
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}

          {events.length > 0 && (
            <footer className="flex items-center justify-between gap-2 border-t border-outline-variant p-md">
              <span className="font-caption text-caption text-on-surface-variant">
                {unreadCount} new since you last looked.
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => clear()}
                className="text-on-surface-variant hover:text-error"
              >
                <Trash2 size={14} />
                Clear log
              </Button>
            </footer>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function EventRow({ event }: { event: AgentEvent }) {
  const time = new Date(event.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <li
      className={cn(
        "rounded-lg border bg-surface-container-lowest p-md transition-colors",
        event.unread
          ? "border-primary/40 bg-primary-container/10"
          : "border-outline-variant",
      )}
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-technical text-base">{eventIcon(event.kind)}</span>
          <span className="font-ui-label text-ui-label font-semibold text-on-surface">
            {event.summary}
          </span>
        </div>
        <span className="shrink-0 font-technical text-[10px] text-on-surface-variant">
          {time}
        </span>
      </div>
      {event.detail && (
        <p className="ml-6 font-caption text-caption text-on-surface-variant">
          {event.detail}
        </p>
      )}
      {event.action && (
        <p className="ml-6 mt-1 font-reading-body text-caption italic text-primary/80">
          “{event.action}”
        </p>
      )}
    </li>
  );
}

function groupByDay(events: AgentEvent[]): Array<[string, AgentEvent[]]> {
  const buckets = new Map<string, AgentEvent[]>();
  for (const e of events) {
    const d = new Date(e.timestamp);
    const key = d.toLocaleDateString([], {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
    const arr = buckets.get(key) ?? [];
    arr.push(e);
    buckets.set(key, arr);
  }
  return Array.from(buckets.entries());
}
