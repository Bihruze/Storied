"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Mic, MicOff } from "lucide-react";
import {
  alignWords,
  isSpeechRecognitionAvailable,
  startRecognition,
  type RecognitionHandle,
  type WordMatch,
} from "@/lib/speech";
import { useProfileStore } from "@/lib/store/profile";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

// Empty subscribe — capability never changes within a session.
const noopSubscribe = () => () => undefined;

/**
 * Pre-flight microphone permission check. Returns "granted" | "denied" |
 * "prompt" | "unsupported". Lets us surface the inline help text BEFORE
 * SpeechRecognition is started, so a denied user sees the resolution path
 * immediately rather than after a confusing in-flight failure.
 */
async function checkMicPermission(): Promise<"granted" | "denied" | "prompt" | "unsupported"> {
  if (typeof navigator === "undefined" || !("permissions" in navigator)) {
    return "unsupported";
  }
  try {
    const status = await navigator.permissions.query({
      name: "microphone" as PermissionName,
    });
    return status.state as "granted" | "denied" | "prompt";
  } catch {
    return "unsupported";
  }
}

interface MicRecordPanelProps {
  expectedTranscript: string;
  /** When true, the user has finished — show comparison highlights */
  showResult: boolean;
  /** Words with mismatch flagged. Provided when showResult=true. */
  resultHighlights?: WordMatch[];
  onComplete: (result: { transcript: string; matches: WordMatch[]; scorePct: number }) => void;
}

export function MicRecordPanel({
  expectedTranscript,
  showResult,
  resultHighlights,
  onComplete,
}: MicRecordPanelProps) {
  const t = useTranslations("speaking");
  const tCommon = useTranslations("common");
  const [recording, setRecording] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showConsent, setShowConsent] = useState(false);
  // useSyncExternalStore: server snapshot returns true (assume available so
  // SSR HTML matches the optimistic case), client snapshot reads the real API.
  const available = useSyncExternalStore(
    noopSubscribe,
    () => isSpeechRecognitionAvailable(),
    () => true,
  );
  const handleRef = useRef<RecognitionHandle | null>(null);
  const micConsentAt = useProfileStore((s) => s.micConsentAt);
  const acceptMicConsent = useProfileStore((s) => s.acceptMicConsent);

  useEffect(() => {
    return () => handleRef.current?.abort();
  }, []);

  const start = async () => {
    setError(null);
    setLiveTranscript("");

    // KVKK / GDPR: surface a one-time disclaimer before the first recording.
    // Web Speech Recognition in Chrome/Edge/Safari sends audio to the
    // browser vendor's cloud — the learner deserves to know.
    if (!micConsentAt) {
      setShowConsent(true);
      return;
    }

    if (!isSpeechRecognitionAvailable()) {
      // Graceful fallback: simulate transcription so the UX stays demonstrable.
      runMockRecognition();
      return;
    }

    // Pre-flight permission check so a denied user gets actionable help
    // *before* recognition trips its own opaque "not-allowed" path.
    const permission = await checkMicPermission();
    if (permission === "denied") {
      setError(t("permissionBlocked"));
      return;
    }

    setRecording(true);
    handleRef.current = startRecognition("en-US", {
      onInterim: (t) => setLiveTranscript(t),
      onFinal: (t) => {
        setLiveTranscript(t);
        const { matches, scorePct } = alignWords(expectedTranscript, t);
        setRecording(false);
        onComplete({ transcript: t, matches, scorePct });
      },
      onError: (e) => {
        setRecording(false);
        if (e === "no-speech") {
          setError(t("noSpeech"));
        } else if (e === "not-allowed") {
          setError(
            "Microphone access is blocked. Open your browser's site settings and re-enable the microphone, then try again.",
          );
        } else if (e === "unavailable") {
          runMockRecognition();
        } else {
          setError(t("recordError", { error: e }));
        }
      },
      onEnd: () => setRecording(false),
    });
  };

  const acceptConsentAndStart = () => {
    acceptMicConsent();
    setShowConsent(false);
    // Re-enter `start` synchronously so the user gets the recording UI
    // immediately — micConsentAt is now set so the gate above passes.
    void start();
  };

  const stop = () => {
    handleRef.current?.stop();
    setRecording(false);
  };

  const runMockRecognition = () => {
    // Used when SpeechRecognition is unavailable. Emits the expected transcript
    // word-by-word so the UI is still demonstrable, then completes with
    // a slightly-imperfect mock result.
    setRecording(true);
    const words = expectedTranscript.split(/\s+/);
    let i = 0;
    const tick = () => {
      if (i >= words.length) {
        setRecording(false);
        // Simulate a small error: drop one word
        const transcript = words
          .filter((_, idx) => idx !== Math.floor(words.length * 0.3))
          .join(" ");
        const { matches, scorePct } = alignWords(expectedTranscript, transcript);
        onComplete({ transcript, matches, scorePct });
        return;
      }
      setLiveTranscript((prev) => (prev ? `${prev} ${words[i]}` : words[i]));
      i++;
      setTimeout(tick, 220);
    };
    tick();
  };

  return (
    <div className="flex flex-col items-center gap-md rounded-lg border border-outline-variant bg-surface-container-lowest p-lg">
      <span className="font-ui-label text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
        {t("yourTurn")}
      </span>

      <button
        type="button"
        onClick={recording ? stop : start}
        disabled={showResult}
        className={cn(
          "relative flex h-32 w-32 items-center justify-center rounded-full transition-all",
          recording
            ? "bg-primary text-on-primary"
            : showResult
            ? "bg-surface-container text-on-surface-variant"
            : "bg-primary-container text-on-primary-container hover:scale-105 active:scale-95"
        )}
        aria-label={recording ? t("stopRecording") : t("startRecording")}
        aria-pressed={recording}
      >
        {recording && (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-0 motion-safe:animate-pulse-ring rounded-full border-2 border-primary"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 motion-safe:animate-pulse-ring rounded-full border-2 border-primary"
              style={{ animationDelay: "0.5s" }}
            />
          </>
        )}
        {showResult ? <MicOff size={36} /> : <Mic size={36} />}
      </button>

      {showResult && resultHighlights ? (
        <p className="max-w-sm text-center font-reading-body text-base">
          {resultHighlights.map((h, i) => (
            <span
              key={i}
              className={cn(
                "mx-0.5 rounded px-1",
                h.ok ? "text-tertiary" : "text-error",
                !h.ok && "underline decoration-dotted underline-offset-4"
              )}
            >
              {h.word}
            </span>
          ))}
        </p>
      ) : (
        <p className="min-h-[1.5em] max-w-sm text-center font-reading-body text-base text-on-surface">
          {liveTranscript || (
            <span className="italic text-on-surface-variant">
              {t("tapToShadow")}
            </span>
          )}
        </p>
      )}

      {error && (
        <p className="font-caption text-caption text-error">{error}</p>
      )}

      {!available && (
        <p className="font-caption text-caption italic text-on-surface-variant">
          {t("recognitionUnavailable")}
        </p>
      )}

      {/* Radix-managed mic-consent dialog. Replaces a manual
          <div role="dialog"> that didn't trap focus, didn't restore on
          close, and ignored Escape — Radix handles all of that. */}
      <Dialog
        open={showConsent}
        onOpenChange={(o) => {
          if (!o) setShowConsent(false);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogTitle className="mb-2">{t("consentTitle")}</DialogTitle>
          <p className="mb-2 font-reading-body text-base text-on-surface">
            {t("consentBodyEn")}
          </p>
          <p
            lang="tr"
            className="mb-lg font-caption text-caption text-on-surface-variant"
          >
            Mikrofona dokunduğunuzda tarayıcınız sesi kaydeder ve kendi konuşma
            tanıma servisine gönderir (Chrome/Edge için Google, Safari için
            Apple). Storied sesinizi kendi sunucularında saklamaz.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowConsent(false)}
              className="rounded-md border border-outline-variant px-md py-2 font-ui-label text-ui-label text-on-surface-variant transition hover:bg-surface-container"
            >
              {tCommon("cancel")}
            </button>
            <button
              type="button"
              onClick={acceptConsentAndStart}
              className="rounded-md bg-primary px-md py-2 font-ui-label text-ui-label font-semibold text-on-primary shadow-soft transition hover:bg-primary/90"
            >
              {t("consentAccept")}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
