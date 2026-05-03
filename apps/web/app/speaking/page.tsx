"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Mic, Headphones } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { NavSidebar } from "@/components/shell/NavSidebar";
import { AudioPlaybackPanel } from "@/components/speaking/AudioPlaybackPanel";
import { MicRecordPanel } from "@/components/speaking/MicRecordPanel";
import { AccuracyCard } from "@/components/speaking/AccuracyCard";
import { DictationPanel } from "@/components/speaking/DictationPanel";
import { images } from "@/lib/content/fixtures";
import { cn } from "@/lib/utils";
import type { WordMatch } from "@/lib/speech";

const LINE = "It is a capital mistake to theorize before one has data.";

type Mode = "shadowing" | "dictation";

interface SpeakingResult {
  transcript: string;
  matches: WordMatch[];
  scorePct: number;
}

type FeedbackTier = "excellent" | "strong" | "ok" | "tryAgain";

function feedbackTier(scorePct: number): FeedbackTier {
  if (scorePct >= 90) return "excellent";
  if (scorePct >= 75) return "strong";
  if (scorePct >= 50) return "ok";
  return "tryAgain";
}

export default function SpeakingPage() {
  const router = useRouter();
  const t = useTranslations("speaking");
  const [mode, setMode] = useState<Mode>("shadowing");
  const [result, setResult] = useState<SpeakingResult | null>(null);

  const handleComplete = (r: SpeakingResult) => setResult(r);
  const handleTryAgain = () => setResult(null);
  const handleContinue = () => router.push("/lexicon");

  const showResult = result !== null;
  const tier = result ? feedbackTier(result.scorePct) : null;
  const fb = tier
    ? {
        title: t(`feedback.${tier}.title`),
        body: t(`feedback.${tier}.body`),
      }
    : null;

  const tabs: Array<{ id: Mode; label: string; icon: React.ComponentType<{ size?: number; className?: string }>; description: string }> = [
    {
      id: "shadowing",
      label: t("shadowingLabel"),
      icon: Mic,
      description: t("shadowingDescription"),
    },
    {
      id: "dictation",
      label: t("dictationLabel"),
      icon: Headphones,
      description: t("dictationDescription"),
    },
  ];

  const activeTab = tabs.find((t) => t.id === mode)!;

  return (
    <AppShell topNavActive="scholar">
      <NavSidebar active="current-tale" />
      <main id="main-content" className="flex flex-1 flex-col items-center gap-lg px-gutter py-xl">
        <header className="text-center">
          <h1 className="mb-2 font-h1 text-h1 text-on-surface">
            {t("practiceHeading", { mode: activeTab.label })}
          </h1>
          <p className="font-reading-body text-base italic text-on-surface-variant">
            {activeTab.description}
          </p>
        </header>

        {/* Mode tabs */}
        <div
          className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low p-1"
          role="tablist"
        >
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => {
                setMode(id);
                setResult(null);
              }}
              className={cn(
                "flex items-center gap-2 rounded-full px-md py-1.5 font-ui-label text-ui-label transition-all",
                mode === id
                  ? "bg-primary text-on-primary shadow-soft"
                  : "text-on-surface-variant hover:bg-surface-container",
              )}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {mode === "shadowing" ? (
          <>
            <div className="grid w-full max-w-4xl grid-cols-1 gap-lg md:grid-cols-2">
              <AudioPlaybackPanel
                characterName="Sherlock Holmes"
                characterPortraitSrc={images.sherlockPortrait}
                quote={LINE}
              />
              <MicRecordPanel
                expectedTranscript={LINE}
                showResult={showResult}
                resultHighlights={result?.matches}
                onComplete={handleComplete}
              />
            </div>

            {result && fb && (
              <AccuracyCard
                scorePct={result.scorePct}
                feedbackTitle={fb.title}
                feedbackBody={fb.body}
                onTryAgain={handleTryAgain}
                onContinue={handleContinue}
              />
            )}
          </>
        ) : (
          <DictationPanel expectedTranscript={LINE} />
        )}
      </main>
    </AppShell>
  );
}
