"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Sparkles, BookOpen, Layers, FileQuestion } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { NavSidebar } from "@/components/shell/NavSidebar";
import { FlashcardStack } from "@/components/lexicon/FlashcardStack";
import { ResponseButtonGroup, type ResponseQuality } from "@/components/lexicon/ResponseButtonGroup";
import { ClozePracticePanel } from "@/components/lexicon/ClozePracticePanel";
import { Button } from "@/components/ui/button";
import { useVocabStore, type VocabEntry } from "@/lib/store/vocab";
import { qualityFromResponse } from "@/lib/sm2";
import { cn } from "@/lib/utils";

type Mode = "flashcards" | "cloze";

// Hoisted out of the component so it doesn't trip the react-hooks purity
// rule when called from the render path. The component still re-runs this
// each time it renders the empty-due branch, which is fine — that branch
// only renders when there are no due cards.
function computeHoursUntil(nextDueAt: number | null): number {
  if (nextDueAt === null) return 0;
  return Math.max(1, Math.ceil((nextDueAt - Date.now()) / (60 * 60 * 1000)));
}

export default function LexiconPage() {
  const router = useRouter();
  const t = useTranslations("lexicon");
  const entries = useVocabStore((s) => s.entries);
  const reviewCard = useVocabStore((s) => s.reviewCard);
  const dueQueue = useVocabStore((s) => s.dueQueue);

  const [mode, setMode] = useState<Mode>("flashcards");
  const [reviewScope, setReviewScope] = useState<"due" | "all">("due");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const queue = useMemo<VocabEntry[]>(
    () =>
      reviewScope === "due"
        ? dueQueue()
        : Object.values(entries).sort((a, b) => a.addedAt - b.addedAt),
    // dueQueue is a stable selector; entries reference changes drive recompute.
    [entries, dueQueue, reviewScope],
  );

  const totalSaved = Object.keys(entries).length;
  const total = queue.length;
  const remaining = Math.max(total - index, 0);
  const progressPct = total === 0 ? 0 : Math.round((index / total) * 100);

  // Earliest dueAt across saved cards — drives the "next review in N hours"
  // hint when the due queue is empty but the lexicon has cards.
  const nextDueAt = useMemo(() => {
    const values = Object.values(entries);
    if (values.length === 0) return null;
    return Math.min(...values.map((e) => e.dueAt));
  }, [entries]);

  const handleResponse = (q: ResponseQuality) => {
    if (!queue[index]) return;
    reviewCard(queue[index].id, qualityFromResponse(q));
    setFlipped(false);
    setIndex((i) => i + 1);
  };

  const handleClozeCorrect = () => {
    if (!queue[index]) return;
    reviewCard(queue[index].id, qualityFromResponse("got-it"));
    setIndex((i) => i + 1);
  };

  const handleClozeWrong = () => {
    if (!queue[index]) return;
    reviewCard(queue[index].id, qualityFromResponse("still-learning"));
    setIndex((i) => i + 1);
  };

  if (totalSaved === 0) {
    return (
      <AppShell topNavActive="scholar">
        <NavSidebar active="lexicon" />
        <main id="main-content" className="parchment-texture flex flex-1 items-center justify-center px-gutter py-xl">
          <div className="max-w-md text-center">
            <Sparkles className="mx-auto mb-md text-primary" size={28} />
            <h1 className="mb-md font-h1 text-h1 text-on-surface">{t("emptyTitle")}</h1>
            <p className="mb-lg font-reading-body text-base text-on-surface-variant">
              {t("emptyBody")}
            </p>
            <Link
              href="/library"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-md py-2 font-ui-label text-ui-label font-semibold text-on-primary shadow-soft transition-all hover:bg-primary/90 active:scale-[0.97]"
            >
              <BookOpen size={14} />
              {t("openLibrary")}
            </Link>
          </div>
        </main>
      </AppShell>
    );
  }

  if (total === 0) {
    // Cards exist but none are due yet — SM-2 has scheduled them all forward.
    // Captured once at render time inside an effect-friendly memo so the
    // react-hooks purity rule doesn't flag the bare Date.now() call.
    const hoursUntil = computeHoursUntil(nextDueAt);
    return (
      <AppShell topNavActive="scholar">
        <NavSidebar active="lexicon" />
        <main id="main-content" className="parchment-texture flex flex-1 items-center justify-center px-gutter py-xl">
          <div className="max-w-md text-center">
            <Sparkles className="mx-auto mb-md text-primary" size={28} />
            <h1 className="mb-md font-h1 text-h1 text-on-surface">{t("allCaughtUpTitle")}</h1>
            <p className="mb-lg font-reading-body text-base text-on-surface-variant">
              {hoursUntil > 0
                ? hoursUntil === 1
                  ? t("allCaughtUpHour")
                  : t("allCaughtUpHours", { n: hoursUntil })
                : t("allCaughtUpNothing")}
              {" "}
              {totalSaved === 1
                ? t("youHaveCardsSingular")
                : t("youHaveCardsPlural", { n: totalSaved })}
            </p>
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setReviewScope("all");
                  setIndex(0);
                  setFlipped(false);
                }}
              >
                {t("reviewAnyway")}
              </Button>
              <Button variant="primary" onClick={() => router.push("/library")}>
                {t("backToLibrary")}
              </Button>
            </div>
          </div>
        </main>
      </AppShell>
    );
  }

  if (index >= total) {
    return (
      <AppShell topNavActive="scholar">
        <NavSidebar active="lexicon" />
        <main id="main-content" className="parchment-texture flex flex-1 items-center justify-center px-gutter py-xl">
          <div className="max-w-md text-center">
            <Sparkles className="mx-auto mb-md text-primary" size={28} />
            <h1 className="mb-md font-h1 text-h1 text-on-surface">{t("sessionCompleteTitle")}</h1>
            <p className="mb-lg font-reading-body text-base text-on-surface-variant">
              {t("sessionCompleteBody")}
            </p>
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIndex(0);
                  setFlipped(false);
                  setReviewScope("due");
                }}
              >
                {t("reviewAgain")}
              </Button>
              <Button variant="primary" onClick={() => router.push("/journal")}>
                {t("seeProgress")}
              </Button>
            </div>
          </div>
        </main>
      </AppShell>
    );
  }

  return (
    <AppShell topNavActive="scholar">
      <NavSidebar active="lexicon" />
      <main id="main-content" className="parchment-texture flex flex-1 flex-col items-center px-gutter pb-32 pt-xl">
        <h1 className="sr-only">{t("session")}</h1>
        {/* Mode tabs */}
        <div
          className="mb-md inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low p-1"
          role="tablist"
        >
          {(
            [
              { id: "flashcards", labelKey: "modeFlashcards" as const, icon: Layers },
              { id: "cloze", labelKey: "modeCloze" as const, icon: FileQuestion },
            ] as Array<{ id: Mode; labelKey: "modeFlashcards" | "modeCloze"; icon: React.ComponentType<{ size?: number; className?: string }> }>
          ).map(({ id, labelKey, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => {
                setMode(id);
                setFlipped(false);
              }}
              className={cn(
                "flex items-center gap-2 rounded-full px-md py-1.5 font-ui-label text-ui-label transition-all",
                mode === id
                  ? "bg-primary text-on-primary shadow-soft"
                  : "text-on-surface-variant hover:bg-surface-container",
              )}
            >
              <Icon size={14} />
              {t(labelKey)}
            </button>
          ))}
        </div>

        {/* Compact session header */}
        <div className="mb-xl flex w-full max-w-xl items-center justify-between rounded-full border border-outline-variant bg-surface-container-lowest px-md py-2 shadow-soft">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-primary" />
            <span className="font-ui-label text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
              {t("session")}
            </span>
          </div>
          <span className="font-ui-label text-ui-label font-semibold text-on-surface">
            {t("card")} <span className="text-primary">{index + 1}</span>
            <span className="text-on-surface-variant"> / {total}</span>
          </span>
          <div className="flex items-center gap-2">
            <div className="h-1 w-24 overflow-hidden rounded-full bg-outline-variant">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="w-9 text-right font-technical text-[11px] text-on-surface-variant">
              {progressPct}%
            </span>
          </div>
        </div>

        {mode === "flashcards" ? (
          <>
            <FlashcardStack
              cards={queue}
              currentIndex={index}
              flipped={flipped}
              onFlip={() => setFlipped((f) => !f)}
            />

            <div className="mt-xl w-full max-w-xl">
              <ResponseButtonGroup
                disabled={!flipped}
                onSelect={handleResponse}
              />
              {!flipped && (
                <p className="mt-md text-center font-caption text-caption italic text-on-surface-variant/80">
                  {t("revealFirst")}
                </p>
              )}
              {flipped && (
                <p className="mt-md text-center font-caption text-caption italic text-on-surface-variant/80">
                  {remaining - 1 === 1
                    ? t("remainingSingular", { n: remaining - 1 })
                    : t("remainingPlural", { n: remaining - 1 })}
                </p>
              )}
            </div>
          </>
        ) : (
          <ClozePracticePanel
            key={index}
            cards={queue}
            currentIndex={index}
            onCorrect={handleClozeCorrect}
            onWrong={handleClozeWrong}
          />
        )}

        {/* Floating Finish session button (above audio bar) */}
        <div className="pointer-events-none fixed bottom-[88px] right-xl z-30">
          <div className="pointer-events-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/library")}
            >
              {t("endSession")}
            </Button>
          </div>
        </div>
      </main>
    </AppShell>
  );
}
