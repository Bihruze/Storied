"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Mic, Send, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useProfileStore } from "@/lib/store/profile";
import { estimateCefr } from "@/lib/agent";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "agent" | "user";
  text: string;
}

const opening: ChatMessage = {
  id: "agent-1",
  role: "agent",
  text:
    "Welcome to Storied. Before we open your first book, tell me about your morning in your own words — anything you like.",
};

const followUp = (turn: number): string => {
  if (turn === 1) {
    return "Lovely. Tell me one more thing — what's a story or character you've enjoyed in English, even partly?";
  }
  if (turn === 2) {
    return "One more — if you could read any author with the help of a friendly detective, who would it be and why?";
  }
  return "Wonderful. I have a sense of where to begin. Stepping into the library now.";
};

export function OnboardingModal() {
  const t = useTranslations("onboarding");
  const hasOnboarded = useProfileStore((s) => s.hasOnboarded);
  const completeOnboarding = useProfileStore((s) => s.completeOnboarding);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([opening]);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState(0);
  const [estimating, setEstimating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!hasOnboarded) {
      const t = setTimeout(() => setOpen(true), 600);
      return () => clearTimeout(t);
    }
  }, [hasOnboarded]);

  const userTurnsRef = useRef<string[]>([]);

  const send = () => {
    const text = draft.trim();
    if (!text || estimating) return;
    userTurnsRef.current.push(text);
    const userMsg: ChatMessage = {
      id: `user-${turns + 1}`,
      role: "user",
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setDraft("");

    const newTurn = turns + 1;
    setTurns(newTurn);

    if (newTurn < 3) {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `agent-${newTurn + 1}`,
            role: "agent",
            text: followUp(newTurn),
          },
        ]);
        setTimeout(() => inputRef.current?.focus(), 100);
      }, 700);
    } else {
      // Real CEFR estimation — runs through agent.ts so it can be confirmed
      // by Kimi on the server when an API key is configured.
      setEstimating(true);
      void (async () => {
        const turns = [...userTurnsRef.current];
        const estimate = await estimateCefr({ l1: "tr", turns });
        const description = describeLevel(estimate.cefr);
        setMessages((prev) => [
          ...prev,
          {
            id: "agent-final",
            role: "agent",
            text: `I read you at ${estimate.cefr} — ${description.toLowerCase()}. Your stories will start there and grow with you.`,
          },
        ]);
        setTimeout(() => {
          completeOnboarding({ cefr: estimate.cefr, description });
          setOpen(false);
        }, 2200);
      })();
    }
  };

  const describeLevel = (cefr: string): string => {
    switch (cefr) {
      case "A1": return "Beginner";
      case "A2": return "Elementary";
      case "B1": return "Intermediate Scholar";
      case "B2": return "Upper Intermediate";
      case "C1": return "Advanced";
      case "C2": return "Mastery";
      default: return "Intermediate Scholar";
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl">
        <div className="mb-md flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container/30">
            <Sparkles size={20} className="text-primary" />
          </div>
          <div>
            <DialogTitle>{t("welcome")}</DialogTitle>
            <DialogDescription>{t("intro")}</DialogDescription>
          </div>
        </div>

        <div className="custom-scrollbar mb-md max-h-80 overflow-y-auto rounded-md bg-surface-container-low p-md">
          <div className="flex flex-col gap-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "max-w-[85%] rounded-lg px-md py-2 font-reading-body text-base leading-snug",
                  m.role === "agent"
                    ? "self-start bg-secondary-container/40 text-on-secondary-container"
                    : "self-end bg-primary-container/30 text-on-primary-container"
                )}
              >
                {m.text}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") send();
            }}
            placeholder={estimating ? t("loadingShort") : t("placeholder")}
            disabled={estimating}
            className="flex-1 rounded-md border border-outline-variant bg-surface-container-lowest px-md py-2 font-ui-label text-ui-label outline-none transition-colors focus:border-primary"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={estimating}
            aria-label="Voice input (coming soon)"
            title="Voice input — coming soon"
          >
            <Mic size={18} />
          </Button>
          <Button
            type="button"
            variant="primary"
            size="icon"
            onClick={send}
            disabled={!draft.trim() || estimating}
            aria-label="Send"
          >
            <Send size={18} />
          </Button>
        </div>

        <button
          type="button"
          onClick={() => {
            completeOnboarding({ cefr: "B1", description: "Intermediate Scholar" });
            setOpen(false);
          }}
          className="mt-md font-caption text-caption text-on-surface-variant underline-offset-2 hover:underline"
        >
          {t("skip")}
        </button>
      </DialogContent>
    </Dialog>
  );
}
