"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, BarChart3, Flame, Clock, BookOpenCheck, NotebookPen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CefrGauge, WeeklyChart, MasteryDonut } from "@/components/journal/lazy";
import { StreakHeatmap } from "@/components/journal/StreakHeatmap";
import { AchievementsGrid } from "@/components/journal/AchievementsGrid";
import { completedStories } from "@/lib/content/fixtures";
import { useProfileStore, type CefrLevel } from "@/lib/store/profile";
import { useVocabStore } from "@/lib/store/vocab";
import { useTutorLogStore } from "@/lib/store/tutorLog";
import { useNotesStore } from "@/lib/store/notes";
import { getCatalogue } from "@/lib/tutor/transferErrors";
import { stories } from "@/content/stories/registry";

const CEFR_DESCRIPTION: Record<CefrLevel, string> = {
  A1: "Beginner",
  A2: "Elementary",
  B1: "High Intermediate",
  B2: "Upper Intermediate",
  C1: "Advanced",
  C2: "Mastery",
};

export function JournalDashboard() {
  const router = useRouter();
  const t = useTranslations("journal");
  const locale = useLocale();
  const intlLocale = locale === "tr" ? "tr-TR" : "en-US";
  const numberFormatter = useMemo(
    () =>
      new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    [intlLocale],
  );
  // Refresh `now` on every visibility change so a tab that's been open
  // overnight doesn't keep counting yesterday's errors as "in the last 7
  // days". Initial value is computed once after mount to avoid SSR/CSR
  // hydration mismatch on a Date() literal.
  const [now, setNow] = useState(() => Date.now());
  const visibilityHandlerRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "visible") setNow(Date.now());
    };
    visibilityHandlerRef.current = onVisibility;
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const cefr = useProfileStore((s) => s.cefr);
  const streak = useProfileStore((s) => s.streak);
  const readDays = useProfileStore((s) => s.readDays);
  const sessions = useProfileStore((s) => s.sessions);
  const vocabEntries = useVocabStore((s) => s.entries);
  const tutorEntries = useTutorLogStore((s) => s.entries);
  const allNotes = useNotesStore((s) => s.notes);
  const quizScores = useProfileStore((s) => s.quizScores);

  // Comprehension quiz running average (across all chapters the learner has
  // attempted). Surfaced as a third hero stat next to Streak + Total Hours.
  // Empty (totalQuestions === 0) renders as "—" so a fresh user doesn't see
  // a fake "0%" stat.
  const quizSummary = useMemo(() => {
    const entries = Object.values(quizScores);
    const totalQuestions = entries.reduce((sum, e) => sum + e.total, 0);
    const totalCorrect = entries.reduce((sum, e) => sum + e.correct, 0);
    const pct =
      totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : null;
    return { count: entries.length, pct };
  }, [quizScores]);

  // Group paragraph notes by chapter, joining the registry's chapter
  // metadata so each row carries a real title + book context. Sorted by
  // most-recent-edit so today's thoughts surface first.
  const notesByChapter = useMemo(() => {
    const groups = new Map<
      string,
      {
        chapterId: string;
        bookId: string;
        chapterNumber: number;
        bookTitle: string;
        chapterTitle: string;
        notes: typeof allNotes;
      }
    >();
    for (const note of allNotes) {
      // Chapter ids look like "sherlock-bohemia:1" — split to look up the
      // book + chapter metadata in the registry.
      const [bookId, chapterStr] = note.chapterId.split(":");
      const chapterNumber = Number(chapterStr) || 0;
      const book = bookId ? stories[bookId] : null;
      const chapter = book?.chapters[chapterNumber];
      const existing = groups.get(note.chapterId);
      if (existing) {
        existing.notes.push(note);
      } else {
        groups.set(note.chapterId, {
          chapterId: note.chapterId,
          bookId: bookId ?? "",
          chapterNumber,
          bookTitle: book?.title ?? "Unknown book",
          chapterTitle: chapter?.meta.title ?? `Chapter ${chapterNumber}`,
          notes: [note],
        });
      }
    }
    return Array.from(groups.values())
      .map((g) => ({
        ...g,
        notes: g.notes.sort((a, b) => b.createdAt - a.createdAt),
      }))
      .sort(
        (a, b) => (b.notes[0]?.createdAt ?? 0) - (a.notes[0]?.createdAt ?? 0),
      );
  }, [allNotes]);

  // Real measured reading time from ChapterReader's mount/unmount window —
  // not an estimate. Falls back to 0 for users who haven't read a chapter
  // yet (or who are on a v0/v1 store before the v2 migration filled it in).
  const totalMinutes = sessions.reduce((acc, s) => acc + s.minutes, 0);
  const totalHours = totalMinutes / 60;

  // Compute aggregates from the underlying entries.
  const tutorCounts = useMemo(() => {
    const out: Record<string, number> = {};
    for (const e of tutorEntries) out[e.errorId] = (out[e.errorId] ?? 0) + 1;
    return out;
  }, [tutorEntries]);

  const catalogue = getCatalogue("tr");
  const tutorPairs = useMemo(
    () => Object.entries(tutorCounts).sort(([, a], [, b]) => b - a),
    [tutorCounts],
  );

  // Weak spots come exclusively from real tutor-log entries — no curated
  // fallback. The empty state below explains how the list gets populated.
  const weakSpots = useMemo(() => {
    if (!catalogue || tutorPairs.length === 0) return [];
    return tutorPairs.slice(0, 3).map(([errorId, count]) => {
      const entry = catalogue.transfer_errors.find((e) => e.id === errorId);
      return {
        id: errorId,
        title: entry?.pattern.replaceAll("_", " ") ?? errorId,
        detail:
          entry?.example_l1_thinking ??
          "A pattern that has surfaced in your recent replies.",
        severity: count >= 3 ? ("high" as const) : ("medium" as const),
        count,
      };
    });
  }, [catalogue, tutorPairs]);

  const vocabValues = Object.values(vocabEntries);
  const masteryCounts = {
    mastered: vocabValues.filter((v) => v.state === "mastered").length,
    familiar: vocabValues.filter((v) => v.state === "familiar").length,
    learning: vocabValues.filter((v) => v.state === "learning" || v.state === "new").length,
    struggling: vocabValues.filter((v) => v.state === "struggling").length,
  };
  const totalVocab =
    masteryCounts.mastered +
    masteryCounts.familiar +
    masteryCounts.learning +
    masteryCounts.struggling;

  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
  const recentSessionErrors = tutorEntries.filter(
    (e) => now - e.timestamp < SEVEN_DAYS_MS,
  ).length;

  const hasReadingHistory = readDays.length > 0;

  return (
    <main id="main-content" className="flex-1 px-gutter py-xl">
      <div className="mx-auto max-w-[1100px] space-y-lg">
        <header>
          <h1 className="mb-sm font-h1 text-h1 text-on-surface">{t("header")}</h1>
          <p className="font-reading-body text-base text-on-surface-variant">
            {hasReadingHistory
              ? "Your narrative journey through the library."
              : "Open a chapter and your progress will appear here."}
          </p>
        </header>

        {/* Top hero row */}
        <section className="grid grid-cols-1 gap-lg lg:grid-cols-12">
          <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-lg shadow-soft lg:col-span-7">
            <div className="flex items-center gap-lg">
              <CefrGauge level={cefr} />
              <div>
                <h2 className="mb-1 font-h2 text-h2">
                  {cefr} — {CEFR_DESCRIPTION[cefr]}
                </h2>
                <p className="max-w-md font-caption text-caption text-on-surface-variant">
                  {hasReadingHistory
                    ? `Your next milestone is ${cefr === "C2" ? "fluency" : nextLevel(cefr)}.`
                    : `Set or confirm your level in Sanctuary, then open a chapter to start tracking.`}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-md lg:col-span-5">
            <div className="rounded-lg bg-primary-container p-lg text-on-primary-container">
              <Flame size={22} className="mb-2" />
              <p className="font-ui-label text-[10px] font-bold uppercase tracking-widest opacity-70">
                {t("readingStreak")}
              </p>
              <p className="font-h1 text-h1">
                {streak} {streak === 1 ? "Day" : "Days"}
              </p>
            </div>
            <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-lg">
              <Clock size={22} className="mb-2 text-primary" />
              <p className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                {t("totalHours")}
              </p>
              <p className="font-h1 text-h1 text-on-surface">
                {totalHours > 0 ? numberFormatter.format(totalHours) : "—"}
              </p>
            </div>
            <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-lg">
              <BookOpenCheck size={22} className="mb-2 text-tertiary" />
              <p className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                {t("comprehension")}
              </p>
              <p className="font-h1 text-h1 text-on-surface">
                {quizSummary.pct !== null ? `${quizSummary.pct}%` : "—"}
              </p>
              {quizSummary.count > 0 ? (
                <p className="mt-1 font-caption text-[10px] text-on-surface-variant">
                  {quizSummary.count === 1
                    ? t("comprehensionAcrossSingular")
                    : t("comprehensionAcrossPlural", { n: quizSummary.count })}
                </p>
              ) : (
                <p className="mt-1 font-caption text-[10px] italic text-on-surface-variant">
                  {t("comprehensionEmpty")}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Streak heatmap — always rendered (it has its own empty state) */}
        <StreakHeatmap />

        {/* Weekly chart only when there is reading history */}
        {hasReadingHistory && (
          <section className="grid grid-cols-1 gap-lg lg:grid-cols-12">
            <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-lg lg:col-span-8">
              <h3 className="mb-lg flex items-center gap-2 font-ui-label text-ui-label font-bold">
                <BarChart3 size={16} className="text-primary" />
                {t("weeklyHeading")}
              </h3>
              <WeeklyChart />
            </div>
            <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-lg lg:col-span-4">
              <h3 className="mb-lg flex items-center gap-2 font-ui-label text-ui-label font-bold">
                <BookOpenCheck size={16} className="text-tertiary" />
                {t("vocabHeading")}
              </h3>
              {totalVocab > 0 ? (
                <MasteryDonut
                  counts={{
                    mastered: masteryCounts.mastered,
                    familiar: masteryCounts.familiar,
                    learning: masteryCounts.learning,
                    struggling: masteryCounts.struggling,
                  }}
                />
              ) : (
                <p className="font-caption text-caption italic text-on-surface-variant">
                  Save words while reading to build your vocabulary mastery profile.
                </p>
              )}
            </div>
          </section>
        )}

        {/* Weak spots — only shows real entries from the tutor log */}
        <section className="rounded-lg border border-outline-variant bg-surface-container-lowest p-lg">
          <div className="mb-lg flex items-center justify-between">
            <h3 className="font-h2 text-h2 text-on-surface">{t("weakSpotsHeading")}</h3>
            {tutorEntries.length > 0 && (
              <span className="font-caption text-caption text-on-surface-variant">
                {recentSessionErrors} correction{recentSessionErrors === 1 ? "" : "s"} in the last 7 days
              </span>
            )}
          </div>
          {weakSpots.length === 0 ? (
            <div className="rounded-md border border-dashed border-outline-variant bg-surface-container-low/40 p-md">
              <p className="font-caption text-caption italic text-on-surface-variant">
                Reply to characters while reading and the tutor will note the
                patterns it sees. Your weak spots populate from real corrections,
                not from a fixed list.
              </p>
            </div>
          ) : (
            <ul className="space-y-md">
              {weakSpots.map((spot) => (
                <li
                  key={spot.id}
                  className="flex items-start gap-md rounded-md border border-outline-variant bg-surface-container-low/40 p-md"
                >
                  <AlertTriangle
                    size={20}
                    className={spot.severity === "high" ? "text-error" : "text-primary"}
                  />
                  <div className="flex-1">
                    <p className="flex items-center gap-2 font-ui-label text-ui-label font-semibold text-on-surface">
                      <span className="capitalize">{spot.title}</span>
                      <span className="rounded-full bg-error-container/40 px-2 py-0.5 font-technical text-[10px] text-error">
                        {spot.count}×
                      </span>
                    </p>
                    <p className="font-caption text-caption text-on-surface-variant">
                      {spot.detail}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => router.push("/lexicon")}>
                    {t("practice")}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Achievements — quiet milestones, computed live from store state */}
        <AchievementsGrid />

        {/* Your notes — paragraph-level annotations the learner left while
            reading. Without this section the notes store was write-only.
            Empty state explains how to capture one. */}
        <section className="rounded-lg border border-outline-variant bg-surface-container-lowest p-lg">
          <div className="mb-lg flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-tertiary-container/40 text-tertiary">
              <NotebookPen size={18} aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-h2 text-h2 text-on-surface">{t("notesHeading")}</h3>
              <p className="font-caption text-caption text-on-surface-variant">
                {t("notesSubtitle")}
              </p>
            </div>
          </div>
          {notesByChapter.length === 0 ? (
            <div className="rounded-md border border-dashed border-outline-variant bg-surface-container-low/40 p-md">
              <p className="font-caption text-caption italic text-on-surface-variant">
                {t("notesEmpty")}
              </p>
            </div>
          ) : (
            <ul className="space-y-md">
              {notesByChapter.map((g) => (
                <li
                  key={g.chapterId}
                  className="rounded-md border border-outline-variant bg-surface-container-low/40 p-md"
                >
                  <div className="mb-2 flex items-start justify-between gap-md">
                    <div>
                      <p className="font-ui-label text-ui-label font-semibold text-on-surface">
                        {g.chapterTitle}
                      </p>
                      <p className="font-caption text-caption text-on-surface-variant">
                        {g.bookTitle}
                      </p>
                    </div>
                    {g.bookId && g.chapterNumber > 0 && (
                      <Link
                        href={`/reading/${g.bookId}/${g.chapterNumber}`}
                        className="shrink-0 rounded-md border border-outline-variant px-md py-1 font-ui-label text-caption text-on-surface-variant transition hover:bg-surface-container hover:text-primary"
                      >
                        {t("openChapter")}
                      </Link>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {g.notes.map((n) => (
                      <li
                        key={n.id}
                        className="border-l-2 border-tertiary/40 pl-3 font-reading-body text-base text-on-surface"
                      >
                        {n.text}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Stories completed — only when the learner has actually completed any */}
        {completedStories.length > 0 && (
          <section>
            <h3 className="mb-lg font-h2 text-h2 text-on-surface">{t("completedHeading")}</h3>
            <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
              {completedStories.map((story) => (
                <div
                  key={story.id}
                  className="group relative h-40 overflow-hidden rounded-lg border border-outline-variant"
                >
                  <Image
                    src={story.thumbnailSrc}
                    alt={story.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-on-background/85 via-on-background/20 to-transparent" />
                  <div className="absolute bottom-md left-md right-md text-white">
                    <span className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-primary-fixed">
                      {story.badge}
                    </span>
                    <p className="font-h2 text-lg">{story.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function nextLevel(c: CefrLevel): CefrLevel {
  const order: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const idx = order.indexOf(c);
  return order[Math.min(idx + 1, order.length - 1)];
}
