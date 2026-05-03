"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Sparkles, ArrowRight, Flame, Target, BookOpen, CircleCheck } from "lucide-react";
import { useProfileStore } from "@/lib/store/profile";
import { useVocabStore } from "@/lib/store/vocab";
import { useTutorLogStore, countsByErrorId } from "@/lib/store/tutorLog";
import { getCatalogue } from "@/lib/tutor/transferErrors";
import { listBooks } from "@/content/stories/registry";

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const GREETINGS = [
  "Good day, scholar.",
  "Welcome back to the library.",
  "Your reading lamp is lit.",
  "Watson is in the next room.",
  "The fog has lifted just enough.",
];

export function TodaysBrief() {
  const t = useTranslations("library");
  const cefr = useProfileStore((s) => s.cefr);
  const streak = useProfileStore((s) => s.streak);
  const dailyGoal = useProfileStore((s) => s.dailyGoal);
  const lastReadDate = useProfileStore((s) => s.lastReadDate);
  const lastBookId = useProfileStore((s) => s.lastBookId);
  const lastChapterNumber = useProfileStore((s) => s.lastChapterNumber);
  const vocabEntries = useVocabStore((s) => s.entries);
  const savedInChapter = useVocabStore((s) => s.savedInChapter);
  const tutorEntries = useTutorLogStore((s) => s.entries);

  // Today's chapter-quota progress. We don't count chapter opens directly,
  // but `lastReadDate === today` is a reliable "did you read today" signal.
  // For multi-chapter goals we currently only signal first session today;
  // expanding to per-session counts requires an open-counts log we don't
  // yet keep.
  const readToday = lastReadDate === todayIso() ? 1 : 0;
  const goalPct = Math.min(100, Math.round((readToday / Math.max(1, dailyGoal)) * 100));

  // Pick a deterministic greeting per day so it doesn't flicker on each render.
  const greeting = useMemo(() => {
    const today = new Date();
    const seed = today.getDate() + today.getMonth() * 31;
    return GREETINGS[seed % GREETINGS.length];
  }, []);

  // Word of the day — prefer the learner's most recent unmastered save
  // from the chapter they last opened, falling back to a global pick when
  // the active book has nothing fresh. Closes the long-standing gap where
  // the brief always pulled the latest word across the entire library.
  const wordOfDay = useMemo(() => {
    const chapterKey =
      lastBookId && lastChapterNumber ? `${lastBookId}:${lastChapterNumber}` : null;
    if (chapterKey) {
      const inChapter = savedInChapter(chapterKey)
        .filter((v) => v.state !== "mastered")
        .sort((a, b) => b.addedAt - a.addedAt);
      if (inChapter[0]) return inChapter[0];
    }
    const candidates = Object.values(vocabEntries)
      .filter((v) => v.state !== "mastered")
      .sort((a, b) => b.addedAt - a.addedAt);
    return candidates[0] ?? null;
  }, [vocabEntries, savedInChapter, lastBookId, lastChapterNumber]);

  // Pattern to watch — most-occurring tutor-shadow correction.
  const patternOfTheWeek = useMemo(() => {
    const counts = countsByErrorId(tutorEntries);
    const top = Object.entries(counts).sort(([, a], [, b]) => b - a)[0];
    if (!top) return null;
    const cat = getCatalogue("tr")?.transfer_errors.find((e) => e.id === top[0]);
    if (!cat) return null;
    return {
      id: top[0],
      pattern: cat.pattern.replaceAll("_", " "),
      example: cat.example_l1_thinking,
      count: top[1],
    };
  }, [tutorEntries]);

  // Reading suggestion — a book the learner has not opened yet.
  const suggestion = useMemo(() => {
    const visited = new Set(tutorEntries.map((e) => e.context?.split(":")[0]));
    const books = listBooks();
    const fresh = books.find((b) => !visited.has(b.id));
    return fresh ?? books[0];
  }, [tutorEntries]);

  return (
    <section className="mx-auto max-w-container-max px-gutter pt-xl">
      <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-soft">
        <div className="flex items-center justify-between border-b border-outline-variant bg-primary-container/15 px-lg py-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-primary" />
            <span className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-primary">
              {t("todaysBriefHeading")}
            </span>
          </div>
          <span className="font-caption text-caption italic text-on-surface-variant">
            {greeting}
          </span>
        </div>

        <div className="grid grid-cols-1 divide-outline-variant md:grid-cols-3 md:divide-x">
          <BriefSection
            icon={Flame}
            label={t("streakLabel")}
            value={
              streak > 0
                ? streak === 1
                  ? t("streakValueSingular", { n: streak })
                  : t("streakValuePlural", { n: streak })
                : "—"
            }
            line={
              streak === 0
                ? t("streakHintEmpty")
                : streak >= 7
                  ? t("streakHintWeek")
                  : streak >= 3
                    ? t("streakHintForming")
                    : t("streakHintLamp")
            }
          />

          <BriefSection
            icon={BookOpen}
            label={t("wordOfDay")}
            value={wordOfDay?.word ?? "—"}
            line={
              wordOfDay
                ? `${wordOfDay.translation} · /${wordOfDay.ipa.replaceAll("/", "")}/`
                : t("wordOfDayEmpty")
            }
          />

          <BriefSection
            icon={Target}
            label={t("patternToWatch")}
            value={patternOfTheWeek ? patternOfTheWeek.pattern : "—"}
            line={
              patternOfTheWeek
                ? t("patternCount", { n: patternOfTheWeek.count })
                : t("patternEmpty")
            }
          />
        </div>

        {/* Daily goal progress — surfaces dailyGoal from Sanctuary so it
            isn't an orphan toggle. If the goal is 1 chapter (default), the
            bar fills the moment the learner opens any chapter today. */}
        <div className="flex items-center gap-3 border-t border-outline-variant bg-surface-container-low/30 px-lg py-2.5">
          <div className="flex items-center gap-2 text-on-surface-variant">
            {goalPct >= 100 ? (
              <CircleCheck size={14} className="text-tertiary" fill="currentColor" strokeWidth={0} />
            ) : (
              <Target size={14} className="text-primary" />
            )}
            <span className="font-ui-label text-[10px] font-bold uppercase tracking-widest">
              {t("todaysQuota")}
            </span>
          </div>
          <div className="flex-1">
            <div className="h-1 w-full overflow-hidden rounded-full bg-outline-variant">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>
          <span className="font-technical text-[11px] text-on-surface-variant">
            {dailyGoal === 1
              ? t("quotaCardSingular", { n: readToday, total: dailyGoal })
              : t("quotaCardPlural", { n: readToday, total: dailyGoal })}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-outline-variant bg-surface-container-low/40 px-lg py-3">
          <p className="font-reading-body text-sm italic text-on-surface">
            <span className="font-ui-label not-italic text-on-surface-variant">
              {t("suggestionTrying")}
            </span>
            <span className="font-h2 text-base text-primary">{suggestion.title}</span>
            <span className="font-ui-label not-italic text-on-surface-variant">
              {t("suggestionContext", { range: suggestion.cefrRange, cefr })}
            </span>
          </p>
          <Link
            href={`/reading/${suggestion.id}/1`}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-md py-1.5 font-ui-label text-caption font-bold uppercase tracking-widest text-on-primary shadow-soft transition-all hover:bg-primary/90 active:scale-[0.97]"
          >
            {t("open")} <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function BriefSection({
  icon: Icon,
  label,
  value,
  line,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
  line: string;
}) {
  return (
    <div className="px-lg py-md">
      <div className="mb-1 flex items-center gap-2">
        <Icon size={14} className="text-primary" />
        <span className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
          {label}
        </span>
      </div>
      <p className="mb-1 font-h2 text-lg text-on-surface">{value}</p>
      <p className="font-caption text-caption italic text-on-surface-variant">
        {line}
      </p>
    </div>
  );
}
