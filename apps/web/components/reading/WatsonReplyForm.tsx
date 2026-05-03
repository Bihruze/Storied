"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Send, Sparkles, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TutorShadowAside } from "./TutorShadowAside";
import { tutorShadow, type TutorShadowResponse } from "@/lib/agent";
import { useTutorLogStore } from "@/lib/store/tutorLog";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { narrateTutorCorrection } from "@/lib/agent-narrator";
import { useProfileStore } from "@/lib/store/profile";
import { speak } from "@/lib/audio";
import { cn } from "@/lib/utils";

// Display label for a known character id. We keep this tiny static map on
// the frontend so the secondary-reply bubble can show "Watson adds" instead
// of "john-watson adds" without forcing every API call to round-trip the
// character's full display name. New characters fall back to an Title-Case
// of the id so the UI never shows a kebab.
const CHARACTER_LABEL: Record<string, string> = {
  "sherlock-holmes": "Holmes",
  "john-watson": "Watson",
  "elizabeth-bennet": "Elizabeth",
};

function characterLabel(id: string | null | undefined): string {
  if (!id) return "";
  if (CHARACTER_LABEL[id]) return CHARACTER_LABEL[id];
  return id
    .split("-")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}

interface WatsonReplyFormProps {
  characterId: string;
  /** Optional second character — when set, the agent dispatches a parallel
   *  in-character reply so the chat shows both characters reacting (e.g.
   *  Sherlock + Watson on the Sherlock-Bohemia chapters). */
  secondaryCharacterId?: string;
  prompt: string;
  sceneContext: string;
}

interface ChatTurn {
  id: string;
  utterance: string;
  correction: TutorShadowResponse["inCharacterCorrection"];
  reply: string | null;
  secondaryReply: string | null;
  secondaryCharacterId: string | null;
}

export function WatsonReplyForm({
  characterId,
  secondaryCharacterId,
  prompt,
  sceneContext,
}: WatsonReplyFormProps) {
  const t = useTranslations("reading");
  const l1 = useProfileStore((s) => s.l1);
  const voicePreference = useProfileStore((s) => s.voicePreference);
  const log = useTutorLogStore((s) => s.log);
  const tutorEntries = useTutorLogStore((s) => s.entries);
  const logAgent = useAgentActivityStore((s) => s.log);

  const [draft, setDraft] = useState("");
  const [history, setHistory] = useState<ChatTurn[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const text = draft.trim();
    if (!text || submitting) return;
    setSubmitting(true);
    try {
      const result = await tutorShadow({
        l1: l1 || "tr",
        utterance: text,
        characterId,
        secondaryCharacterId,
        turnIndex: history.length,
      });
      const top = result.errors[0] ?? null;
      if (top) {
        log({
          utterance: text,
          errorId: top.id,
          category: top.category,
          pattern: top.id,
          confidence: top.confidence,
          context: sceneContext,
        });
        const todayMs = 24 * 60 * 60 * 1000;
        const cutoff = Date.now() - todayMs;
        const occurrence =
          tutorEntries.filter((e) => e.errorId === top.id && e.timestamp > cutoff).length + 1;
        logAgent(narrateTutorCorrection(top.category, top.id, occurrence));
      }

      setHistory((h) => [
        ...h,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          utterance: text,
          correction: result.inCharacterCorrection,
          reply: result.narrativeReply ?? null,
          secondaryReply: result.secondaryReply ?? null,
          secondaryCharacterId: result.secondaryCharacterId ?? null,
        },
      ]);
      setDraft("");
    } catch (err) {
      console.error("tutorShadow failed", err);
    } finally {
      setSubmitting(false);
    }
  };

  const playReply = (text: string) => {
    speak({ text, voicePreference });
  };

  return (
    <section
      className="my-xl overflow-hidden rounded-xl border-2 border-primary-container/40 bg-surface-container-lowest shadow-soft-lg"
      aria-label="Reply to the chapter"
    >
      {/* Prompt header strip */}
      <div className="flex items-center gap-3 border-b border-outline-variant bg-primary-container/10 px-lg py-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary shadow-soft">
          <Sparkles size={14} />
        </div>
        <div className="flex-1">
          <p className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-primary">
            {t("watsonReplyHeading")}
          </p>
          <p className="font-reading-body text-sm italic leading-snug text-on-surface">
            {prompt}
          </p>
        </div>
        {history.length > 0 && (
          <span className="rounded-full bg-surface-container px-2 py-0.5 font-technical text-[10px] text-on-surface-variant">
            {t("watsonReplyTurn", { n: history.length })}
          </span>
        )}
      </div>

      {/* Multi-turn chat history */}
      {history.length > 0 && (
        <div className="space-y-md border-b border-outline-variant bg-surface-container-low/30 p-lg">
          {history.map((h, i) => (
            <div key={h.id} className="space-y-2">
              {/* User reply */}
              <div className="flex justify-end">
                <div className="max-w-[80%] space-y-1">
                  <p className="rounded-2xl rounded-tr-md bg-primary-container/40 px-md py-2 font-reading-body text-base text-on-primary-container shadow-soft">
                    {h.utterance}
                  </p>
                  <p className="text-right font-caption text-[10px] text-on-surface-variant">
                    {t("watsonReplyTurn", { n: i + 1 })}
                  </p>
                </div>
              </div>

              {/* Tutor correction (if any) */}
              {h.correction && <TutorShadowAside correction={h.correction} />}

              {/* Character reply (primary) */}
              {h.reply && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] space-y-1">
                    <div className="flex items-end gap-2">
                      <p className="rounded-2xl rounded-tl-md bg-secondary-container/40 px-md py-2 font-reading-body text-base italic text-on-secondary-container shadow-soft">
                        “{h.reply}”
                      </p>
                      <button
                        type="button"
                        onClick={() => playReply(h.reply!)}
                        className="mb-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
                        aria-label={t("watsonHearLine")}
                        title={t("watsonVoiceLine")}
                      >
                        <Volume2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Secondary character reply — Watson chiming in after Sherlock,
                  for example. Visually distinct (tertiary tone, smaller font,
                  prefixed with the character name) so the reader can tell
                  the two voices apart. */}
              {h.secondaryReply && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] space-y-1">
                    <div className="flex items-end gap-2">
                      <p className="rounded-2xl rounded-tl-md bg-tertiary-container/30 px-md py-2 font-reading-body text-sm italic text-on-tertiary-container shadow-soft">
                        <span className="block font-ui-label text-[10px] font-bold uppercase tracking-widest text-tertiary opacity-80">
                          {t("secondarySpeaker", {
                            name: characterLabel(h.secondaryCharacterId),
                          })}
                        </span>
                        “{h.secondaryReply}”
                      </p>
                      <button
                        type="button"
                        onClick={() => playReply(h.secondaryReply!)}
                        className="mb-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-tertiary"
                        aria-label={t("watsonHearLine")}
                        title={t("watsonVoiceLine")}
                      >
                        <Volume2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="p-lg">
        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                submit();
              }
            }}
            rows={2}
            placeholder={t("watsonPlaceholder")}
            disabled={submitting}
            className={cn(
              "flex-1 resize-none rounded-md border border-outline-variant bg-surface-container-low/40 p-md font-reading-body text-base text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/60 focus:border-primary focus:bg-surface-container-lowest",
              submitting && "opacity-60",
            )}
          />
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={submit}
            disabled={!draft.trim() || submitting}
            aria-label={t("watsonReply")}
          >
            <Send size={16} />
            <span>{submitting ? "…" : t("watsonReply")}</span>
          </Button>
        </div>

        <p className="mt-2 font-caption text-caption italic text-on-surface-variant">
          <kbd className="rounded bg-surface-container px-1 font-technical">⌘ Enter</kbd>{" "}
          {t("watsonHint")}
        </p>
      </div>
    </section>
  );
}
