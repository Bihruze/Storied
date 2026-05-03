"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Sparkles, Loader2, X } from "lucide-react";
import { ChapterContent } from "./ChapterContent";
import { generateChapter } from "@/lib/agent";
import { useGeneratedChaptersStore, type GeneratedChapter } from "@/lib/store/generatedChapters";
import { useProfileStore } from "@/lib/store/profile";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { narrateChapterGenerated } from "@/lib/agent-narrator";

interface GenerateChapterButtonProps {
  bookId: string;
  currentChapterNumber: number;
}

export function GenerateChapterButton({ bookId, currentChapterNumber }: GenerateChapterButtonProps) {
  const router = useRouter();
  const t = useTranslations("reading");
  const cefr = useProfileStore((s) => s.cefr);
  const l1 = useProfileStore((s) => s.l1);
  const add = useGeneratedChaptersStore((s) => s.add);
  const remove = useGeneratedChaptersStore((s) => s.remove);
  const all = useGeneratedChaptersStore((s) => s.chapters);
  const logAgent = useAgentActivityStore((s) => s.log);

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Most recent generated chapter for THIS book + chapter
  const generated: GeneratedChapter | undefined = all.find(
    (c) => c.bookId === bookId && c.basedOnChapter === currentChapterNumber,
  );

  const generate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const result = await generateChapter({
        bookId,
        basedOnChapter: currentChapterNumber,
        cefr,
        userL1: l1,
      });
      const stored = add({
        bookId,
        basedOnChapter: currentChapterNumber,
        title: result.title,
        cefr,
        paragraphs: result.paragraphs,
        provenance: result.provenance,
      });
      logAgent(
        narrateChapterGenerated(
          stored.title,
          stored.paragraphs.length,
          cefr,
          result.provenance,
        ),
      );
      // Navigate to the dedicated route so the new chapter becomes a
      // first-class readable: persisted, deep-linkable, and surfaced via a
      // BookCard badge. Without this push the chapter was render-only and
      // disappeared on the next page change.
      router.push(`/reading/${bookId}/gen/${stored.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setGenerating(false);
    }
  };

  const dismiss = () => {
    if (generated) remove(generated.id);
  };

  return (
    <section className="my-xl">
      {!generated && !generating && (
        <div className="rounded-xl border-2 border-dashed border-primary/30 bg-primary-container/10 p-lg text-center">
          <Sparkles size={20} className="mx-auto mb-2 text-primary" />
          <p className="mb-1 font-h2 text-lg text-on-surface">
            {t("generate.heading")}
          </p>
          <p className="mb-md font-reading-body text-base italic text-on-surface-variant">
            {t("generate.body")}
          </p>
          <button
            type="button"
            onClick={generate}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-md py-2 font-ui-label text-ui-label font-bold uppercase tracking-widest text-on-primary shadow-soft-lg transition-all hover:bg-primary/90 active:scale-[0.97]"
          >
            <Sparkles size={14} />
            {t("generate.cta")}
          </button>
        </div>
      )}

      {generating && (
        <div className="rounded-xl border-2 border-primary/30 bg-primary-container/10 p-lg text-center">
          <Loader2 size={24} className="mx-auto mb-2 animate-spin text-primary" />
          <p className="font-ui-label text-ui-label text-on-surface">
            {t("generate.writing")}
          </p>
          <p className="mt-1 font-caption text-caption italic text-on-surface-variant">
            {t("generate.composing")}
          </p>
        </div>
      )}

      {error && !generating && (
        <div className="rounded-xl border-2 border-error/30 bg-error-container/20 p-lg text-center">
          <p className="font-ui-label text-ui-label font-semibold text-error">
            {t("generate.failed")}
          </p>
          <p className="mt-1 font-caption text-caption italic text-on-surface-variant">
            {error}
          </p>
          <button
            type="button"
            onClick={generate}
            className="mt-md inline-flex items-center gap-2 rounded-md border border-outline-variant bg-surface-container-lowest px-md py-1.5 font-ui-label text-ui-label transition-colors hover:bg-surface-container"
          >
            {t("generate.tryAgain")}
          </button>
        </div>
      )}

      {generated && !generating && (
        <div className="overflow-hidden rounded-xl border border-primary/30 bg-surface-container-lowest shadow-soft-lg">
          <header className="flex items-start justify-between gap-3 border-b border-outline-variant bg-primary-container/10 px-lg py-3">
            <div>
              <p className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-primary">
                {t("generate.provenance", {
                  provider:
                    generated.provenance === "kimi"
                      ? "Kimi K2.6"
                      : generated.provenance === "gemini"
                        ? "Gemini"
                        : t("generate.providerMock"),
                  cefr: generated.cefr,
                })}
              </p>
              <h3 className="mt-0.5 font-h2 text-h2 text-on-surface">
                {generated.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={dismiss}
              className="shrink-0 rounded-md p-1 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-error"
              aria-label={t("generate.dismiss")}
              title={t("generate.dismiss")}
            >
              <X size={16} />
            </button>
          </header>
          <div className="px-lg py-lg">
            <ChapterContent
              paragraphs={generated.paragraphs}
              chapterId={`${generated.bookId}:gen:${generated.id}`}
            />
            <div className="mt-md flex items-center justify-between gap-2 rounded-md bg-surface-container-low/40 p-md">
              <p className="font-caption text-caption italic text-on-surface-variant">
                {t("generate.savedHint")}
              </p>
              <button
                type="button"
                onClick={generate}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-1.5 font-ui-label text-caption font-semibold text-primary transition-colors hover:bg-surface-container"
              >
                <Sparkles size={12} />
                {t("generate.regenerate")}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
