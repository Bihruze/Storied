"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import {
  ALargeSmall,
  AlertTriangle,
  BookmarkCheck,
  Flame,
  Globe2,
  Goal,
  GraduationCap,
  Mic2,
  RotateCcw,
  Sparkles,
  Sun,
  Moon,
  MonitorCog,
} from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { NavSidebar } from "@/components/shell/NavSidebar";
import { BackendStatusCard } from "@/components/sanctuary/BackendStatusCard";
import { Button } from "@/components/ui/button";
import { speak } from "@/lib/audio";
import { cn } from "@/lib/utils";
import {
  useProfileStore,
  type CefrLevel,
  type VoicePreference,
  type ThemePreference,
} from "@/lib/store/profile";
import { useVocabStore } from "@/lib/store/vocab";
import { useTutorLogStore } from "@/lib/store/tutorLog";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { useGeneratedChaptersStore } from "@/lib/store/generatedChapters";
import { useNotesStore } from "@/lib/store/notes";
import { useAchievementToastsStore } from "@/lib/store/achievementToasts";

const CEFR_LEVELS: Array<{ id: CefrLevel; label: string; hint: string }> = [
  { id: "A1", label: "A1", hint: "Beginner" },
  { id: "A2", label: "A2", hint: "Elementary" },
  { id: "B1", label: "B1", hint: "Intermediate" },
  { id: "B2", label: "B2", hint: "Upper intermediate" },
  { id: "C1", label: "C1", hint: "Advanced" },
  { id: "C2", label: "C2", hint: "Mastery" },
];

const VOICES: Array<{ id: VoicePreference; label: string; sample: string }> = [
  { id: "male-uk", label: "Sherlock — UK male", sample: "It is a capital mistake to theorize before one has data." },
  { id: "female-uk", label: "Mrs Hudson — UK female", sample: "Your tea, Mr Holmes." },
  { id: "male-us", label: "American narrator — male", sample: "The fog rolled across Baker Street." },
  { id: "female-us", label: "American narrator — female", sample: "The case was, in a word, peculiar." },
  { id: "default", label: "System default", sample: "Welcome to Storied." },
];

const THEMES: Array<{ id: ThemePreference; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = [
  { id: "system", label: "System", icon: MonitorCog },
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
];

// L1 options. Three languages now ship a transfer-error catalogue and
// detector hooks (TR full, ES + ZH seed). The remaining slots stay
// disabled until their catalogues are populated.
const L1_OPTIONS: Array<{ id: string; label: string; enabled: boolean }> = [
  { id: "tr", label: "Türkçe", enabled: true },
  { id: "es", label: "Español", enabled: true },
  { id: "zh", label: "中文 (Mandarin)", enabled: true },
  { id: "ar", label: "العربية (preview)", enabled: false },
  { id: "ja", label: "日本語 (preview)", enabled: false },
];

export default function SanctuaryPage() {
  const t = useTranslations("sanctuary");
  const router = useRouter();

  const cefr = useProfileStore((s) => s.cefr);
  const description = useProfileStore((s) => s.description);
  const setLevel = useProfileStore((s) => s.setLevel);
  const voicePreference = useProfileStore((s) => s.voicePreference);
  const setVoicePreference = useProfileStore((s) => s.setVoicePreference);
  const theme = useProfileStore((s) => s.theme);
  const setTheme = useProfileStore((s) => s.setTheme);
  const l1 = useProfileStore((s) => s.l1);
  const setL1 = useProfileStore((s) => s.setL1);
  const streak = useProfileStore((s) => s.streak);
  const dailyGoal = useProfileStore((s) => s.dailyGoal);
  const setDailyGoal = useProfileStore((s) => s.setDailyGoal);
  const readingFontSize = useProfileStore((s) => s.readingFontSize);
  const setReadingFontSize = useProfileStore((s) => s.setReadingFontSize);
  const featureShowcaseDismissed = useProfileStore(
    (s) => s.featureShowcaseDismissed,
  );
  const restoreFeatureShowcase = useProfileStore(
    (s) => s.restoreFeatureShowcase,
  );
  const reset = useProfileStore((s) => s.reset);

  const vocabEntries = useVocabStore((s) => s.entries);
  const clearAgentActivity = useAgentActivityStore((s) => s.clear);
  const clearGeneratedChapters = useGeneratedChaptersStore((s) => s.clear);
  const clearNotes = useNotesStore((s) => s.clear);
  const resetAchievementToasts = useAchievementToastsStore((s) => s.reset);
  const tutorEntryCount = useTutorLogStore((s) => s.entries.length);
  const clearVocab = useVocabStore((s) => s.removeWord);
  const clearTutor = useTutorLogStore((s) => s.clear);

  // Derived in userland — selecting Object.keys directly returns a fresh array
  // each render and would loop the component.
  const vocabCount = useMemo(
    () => Object.keys(vocabEntries).length,
    [vocabEntries],
  );
  const allVocabIds = useMemo(
    () => Object.keys(vocabEntries),
    [vocabEntries],
  );

  const [confirmReset, setConfirmReset] = useState(false);

  const previewVoice = (id: VoicePreference) => {
    const sample = VOICES.find((v) => v.id === id)?.sample ?? "";
    speak({ text: sample, voicePreference: id });
  };

  const performReset = () => {
    // Clear every persisted store, not just profile + vocab + tutor log.
    // Without this the agent-activity timeline, generated-chapter cache,
    // paragraph notes, and achievement-toast "seen" set survive a reset
    // — confusing for someone trying to start fresh.
    allVocabIds.forEach((id) => clearVocab(id));
    clearTutor();
    clearAgentActivity();
    clearGeneratedChapters();
    clearNotes();
    resetAchievementToasts();
    reset();
    setConfirmReset(false);
    // Hard reload after the push so the onboarding modal re-mounts on the
    // fresh profile (hasOnboarded is false again, but Zustand selectors
    // already had their initial subscription — without the reload, the
    // modal does not re-open until the next manual refresh).
    router.push("/library");
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => window.location.reload());
    }
  };

  // Prefer the description the onboarding probe (or a manual override)
  // wrote into the profile store — that's the line the user actually saw
  // when their level was assigned. Fall back to the local CEFR_LEVELS hint
  // table when the store has nothing useful (e.g. the legacy default).
  const cefrDescription = (id: CefrLevel) => {
    if (id === cefr && description && description !== "New scholar") {
      return description;
    }
    return CEFR_LEVELS.find((l) => l.id === id)?.hint ?? "";
  };

  return (
    <AppShell topNavActive="library">
      <NavSidebar active="sanctuary" />
      <main id="main-content" className="flex-1 overflow-y-auto px-gutter py-xl">
        <div className="mx-auto max-w-3xl space-y-lg">
          <header>
            <h1 className="mb-sm font-h1 text-h1 text-on-surface">{t("header")}</h1>
            <p className="font-reading-body text-base text-on-surface-variant">
              {t("intro")}
            </p>
          </header>

          {/* Backend status — visible up top so people see what's wired */}
          <BackendStatusCard />

          {/* Stats strip */}
          <section className="grid grid-cols-2 gap-md sm:grid-cols-4">
            <Stat icon={Flame} label={t("stats.streak")} value={`${streak}d`} accent="primary" />
            <Stat icon={BookmarkCheck} label={t("stats.vocab")} value={`${vocabCount}`} />
            <Stat icon={Sparkles} label={t("stats.tutor")} value={`${tutorEntryCount}`} />
            <Stat icon={GraduationCap} label={t("stats.level")} value={cefr} />
          </section>

          {/* Daily reading goal */}
          <SettingsCard
            title={t("goalTitle")}
            subtitle={t("goalSubtitle")}
            icon={Goal}
          >
            <div className="flex items-center gap-3">
              {[1, 2, 3, 5, 7].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setDailyGoal(n)}
                  className={cn(
                    "flex h-12 w-12 flex-col items-center justify-center rounded-full border-2 font-h2 text-base transition-all",
                    dailyGoal === n
                      ? "border-primary bg-primary text-on-primary shadow-soft"
                      : "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container",
                  )}
                  aria-label={`Set daily goal to ${n}`}
                >
                  {n}
                </button>
              ))}
              <span className="ml-2 font-caption text-caption italic text-on-surface-variant">
                {dailyGoal === 1
                  ? t("goalUnitSingular")
                  : t("goalUnitPlural", { n: dailyGoal })}
              </span>
            </div>
          </SettingsCard>

          {/* Reading text size — also adjustable inline in the reader, but
              surfaced here so the value can be set before opening a chapter
              (and so a learner who wants larger type from the start has a
              discoverable knob). Bound to the same readingFontSize the
              reader reads. */}
          <SettingsCard
            title={t("fontSizeTitle")}
            subtitle={t("fontSizeSubtitle")}
            icon={ALargeSmall}
          >
            <div className="flex items-center gap-3">
              {[16, 18, 20, 22, 24].map((px) => (
                <button
                  key={px}
                  type="button"
                  onClick={() => setReadingFontSize(px)}
                  aria-pressed={readingFontSize === px}
                  className={cn(
                    "rounded-md border px-3 py-2 transition-all",
                    readingFontSize === px
                      ? "border-primary bg-primary text-on-primary shadow-soft"
                      : "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container",
                  )}
                  style={{ fontSize: `${px}px`, lineHeight: 1.1 }}
                >
                  Aa
                </button>
              ))}
              <span className="ml-2 font-caption text-caption italic text-on-surface-variant">
                {readingFontSize}px
              </span>
            </div>
          </SettingsCard>

          {/* Restore Library intro card — only visible after the user has
              dismissed it. Pure pass-through toggle, no extra UI clutter for
              first-time visitors who never closed it. */}
          {featureShowcaseDismissed && (
            <SettingsCard
              title={t("showcaseRestoreTitle")}
              subtitle={t("showcaseRestoreSubtitle")}
              icon={Sparkles}
            >
              <Button variant="outline" onClick={restoreFeatureShowcase}>
                {t("showcaseRestoreButton")}
              </Button>
            </SettingsCard>
          )}

          {/* Reading level */}
          <SettingsCard
            title={t("cefrTitle")}
            subtitle={t("cefrSubtitle")}
          >
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {CEFR_LEVELS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLevel(l.id, l.hint)}
                  className={cn(
                    "rounded-md border p-2 text-center transition-all",
                    cefr === l.id
                      ? "border-primary bg-primary text-on-primary shadow-soft"
                      : "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container"
                  )}
                >
                  <div className="font-h2 text-base font-semibold">{l.label}</div>
                  <div className="font-caption text-[10px] uppercase tracking-tight opacity-80">
                    {l.hint}
                  </div>
                </button>
              ))}
            </div>
          </SettingsCard>

          {/* Native language */}
          <SettingsCard
            title={t("l1Title")}
            subtitle={t("l1Subtitle")}
            icon={Globe2}
          >
            <div className="flex flex-wrap gap-2">
              {L1_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setL1(opt.id)}
                  disabled={!opt.enabled}
                  title={
                    opt.enabled
                      ? t("l1UseTitle", { label: opt.label })
                      : t("l1ComingSoon", { label: opt.label })
                  }
                  className={cn(
                    "rounded-full border px-3 py-1.5 font-ui-label text-ui-label transition-all",
                    l1 === opt.id
                      ? "border-primary bg-primary text-on-primary"
                      : "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container",
                    !opt.enabled && "cursor-not-allowed opacity-50"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </SettingsCard>

          {/* UI language — separate from L1 because the UI may be in
              Turkish even when the catalogue is, say, Spanish. Sets a
              cookie that the next-intl request handler reads on every
              request. A full reload is required because the message
              bundles are loaded server-side. */}
          <SettingsCard
            title={t("uiTitle")}
            subtitle={t("uiSubtitle")}
            icon={Globe2}
          >
            <div className="flex flex-wrap gap-2">
              {[
                { id: "en", label: "English" },
                { id: "tr", label: "Türkçe" },
                { id: "ar", label: "العربية (experimental)" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    document.cookie = `storied-locale=${opt.id}; path=/; max-age=${60 * 60 * 24 * 365}`;
                    // Reload so the server re-resolves the locale and ships
                    // the right message bundle on the very next paint.
                    window.location.reload();
                  }}
                  className="rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 font-ui-label text-ui-label text-on-surface transition-all hover:bg-surface-container"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </SettingsCard>

          {/* Voice */}
          <SettingsCard
            title={t("voiceTitle")}
            subtitle={t("voiceSubtitle")}
            icon={Mic2}
          >
            <ul className="space-y-2">
              {VOICES.map((v) => (
                <li
                  key={v.id}
                  className={cn(
                    "flex items-center justify-between rounded-md border p-3 transition-all",
                    voicePreference === v.id
                      ? "border-primary bg-primary-container/15"
                      : "border-outline-variant bg-surface-container-lowest hover:bg-surface-container"
                  )}
                >
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => setVoicePreference(v.id)}
                      className="text-left font-ui-label text-ui-label font-semibold text-on-surface"
                    >
                      {v.label}
                    </button>
                    <span className="font-caption text-caption italic text-on-surface-variant">
                      “{v.sample}”
                    </span>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => previewVoice(v.id)}>
                    {t("voicePreview")}
                  </Button>
                </li>
              ))}
            </ul>
          </SettingsCard>

          {/* Theme */}
          <SettingsCard
            title={t("themeTitle")}
            subtitle={t("themeSubtitle")}
          >
            <div className="grid grid-cols-3 gap-2">
              {THEMES.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTheme(id)}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-md border p-3 transition-all",
                    theme === id
                      ? "border-primary bg-primary text-on-primary shadow-soft"
                      : "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container"
                  )}
                >
                  <Icon size={16} />
                  <span className="font-ui-label text-ui-label">{label}</span>
                </button>
              ))}
            </div>
          </SettingsCard>

          {/* Danger zone */}
          <SettingsCard
            title={t("resetTitle")}
            subtitle={t("resetSubtitle")}
            icon={AlertTriangle}
            tone="danger"
          >
            {!confirmReset ? (
              <Button
                variant="outline"
                onClick={() => setConfirmReset(true)}
                className="border-error text-error hover:bg-error/10"
              >
                <RotateCcw size={14} />
                {t("resetButton")}
              </Button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-ui-label text-ui-label text-on-surface">
                  {t("resetConfirm", {
                    vocab: vocabCount,
                    tutor: tutorEntryCount,
                  })}
                </span>
                <Button variant="outline" onClick={() => setConfirmReset(false)}>
                  {t("resetCancel")}
                </Button>
                <Button variant="destructive" onClick={performReset}>
                  {t("resetYes")}
                </Button>
              </div>
            )}
          </SettingsCard>

          <p className="pt-md font-caption text-caption italic text-on-surface-variant">
            {t("footerEstimate", { cefr, description: cefrDescription(cefr) })}{" "}
            {t("footerStorage", { key: "storied-profile" })}
          </p>
        </div>
      </main>
    </AppShell>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
  accent?: "primary";
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-md",
        accent === "primary"
          ? "border-primary-container bg-primary-container text-on-primary-container"
          : "border-outline-variant bg-surface-container-lowest"
      )}
    >
      <Icon size={18} className={accent === "primary" ? "" : "text-primary"} />
      <p className="mt-2 font-ui-label text-[10px] font-bold uppercase tracking-widest opacity-80">
        {label}
      </p>
      <p className="font-h2 text-2xl">{value}</p>
    </div>
  );
}

function SettingsCard({
  title,
  subtitle,
  icon: Icon,
  tone,
  children,
}: {
  title: string;
  subtitle: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  tone?: "danger";
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border p-lg",
        tone === "danger"
          ? "border-error/30 bg-error-container/10"
          : "border-outline-variant bg-surface-container-lowest"
      )}
    >
      <header className="mb-md flex items-start gap-3">
        {Icon && (
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full",
              tone === "danger"
                ? "bg-error/15 text-error"
                : "bg-primary-container/30 text-primary"
            )}
          >
            <Icon size={18} />
          </div>
        )}
        <div>
          <h2 className="font-h2 text-lg text-on-surface">{title}</h2>
          <p className="font-caption text-caption text-on-surface-variant">{subtitle}</p>
        </div>
      </header>
      {children}
    </section>
  );
}
