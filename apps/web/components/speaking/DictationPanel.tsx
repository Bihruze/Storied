"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Volume2, RotateCcw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { speak, stopSpeaking } from "@/lib/audio";
import { alignWords, type WordMatch } from "@/lib/speech";
import { useProfileStore } from "@/lib/store/profile";
import { cn } from "@/lib/utils";

interface DictationPanelProps {
  expectedTranscript: string;
}

export function DictationPanel({ expectedTranscript }: DictationPanelProps) {
  const voicePreference = useProfileStore((s) => s.voicePreference);
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [matches, setMatches] = useState<WordMatch[] | null>(null);
  const [scorePct, setScorePct] = useState(0);
  const [playCount, setPlayCount] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const playLine = (rate: number) => {
    setPlayCount((n) => n + 1);
    speak({
      text: expectedTranscript,
      rate,
      voicePreference,
    });
  };

  const handleSubmit = () => {
    if (!text.trim()) return;
    const r = alignWords(expectedTranscript, text);
    setMatches(r.matches);
    setScorePct(r.scorePct);
    setSubmitted(true);
  };

  const reset = () => {
    setText("");
    setMatches(null);
    setSubmitted(false);
    setScorePct(0);
    setPlayCount(0);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <div className="grid w-full max-w-3xl grid-cols-1 gap-lg lg:grid-cols-5">
      {/* Audio control */}
      <div className="flex flex-col items-center gap-md rounded-lg border border-outline-variant bg-surface-container-low p-lg lg:col-span-2">
        <span className="font-ui-label text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
          The line
        </span>
        <div className="flex h-32 w-32 items-center justify-center rounded-full bg-primary text-on-primary shadow-soft-lg">
          <Volume2 size={36} />
        </div>
        <p className="text-center font-caption text-caption italic text-on-surface-variant">
          {playCount === 0
            ? "Hit play to hear the line — then type exactly what you heard."
            : `Played ${playCount} time${playCount === 1 ? "" : "s"}.`}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button variant="primary" size="md" onClick={() => playLine(0.95)}>
            <Play size={14} />
            Play
          </Button>
          <Button variant="outline" size="md" onClick={() => playLine(0.7)}>
            Play slow
          </Button>
        </div>
      </div>

      {/* Input + result */}
      <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-lg lg:col-span-3">
        <span className="font-ui-label text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
          Your transcription
        </span>
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={submitted}
          rows={4}
          placeholder="Type the line as you heard it…"
          className={cn(
            "mt-2 w-full resize-none rounded-md border border-outline-variant bg-surface-container-low/40 p-md font-reading-body text-base outline-none transition-colors placeholder:text-on-surface-variant/60 focus:border-primary focus:bg-surface-container-lowest",
            submitted && "opacity-60",
          )}
        />

        {submitted && matches && (
          <div className="mt-md rounded-md border border-outline-variant bg-surface-container-low/30 p-md">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-ui-label text-ui-label font-semibold text-on-surface">
                Word-for-word match
              </span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 font-technical text-[11px] font-bold",
                  scorePct >= 90
                    ? "bg-tertiary text-on-tertiary"
                    : scorePct >= 70
                      ? "bg-primary text-on-primary"
                      : "bg-error/80 text-on-error",
                )}
              >
                {scorePct}%
              </span>
            </div>
            <p className="font-reading-body text-base">
              {matches.map((m, i) => (
                <span
                  key={i}
                  className={cn(
                    "mx-0.5 rounded px-1",
                    m.ok
                      ? "text-tertiary"
                      : "text-error underline decoration-dotted underline-offset-4",
                  )}
                >
                  {m.word}
                </span>
              ))}
            </p>
            <p className="mt-2 font-caption text-caption italic text-on-surface-variant">
              Expected: <em>{expectedTranscript}</em>
            </p>
          </div>
        )}

        <div className="mt-md flex items-center gap-2">
          {!submitted ? (
            <>
              <Button
                variant="primary"
                size="md"
                onClick={handleSubmit}
                disabled={!text.trim()}
              >
                <Send size={14} />
                Submit
              </Button>
              <span className="font-caption text-caption italic text-on-surface-variant">
                You can play the line as many times as you like before
                submitting.
              </span>
            </>
          ) : (
            <Button variant="outline" size="md" onClick={reset}>
              <RotateCcw size={14} />
              Try again
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
