"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Sparkles } from "lucide-react";
import { ChapterContent } from "./ChapterContent";
import { useGeneratedChaptersStore } from "@/lib/store/generatedChapters";
import { useProfileStore } from "@/lib/store/profile";
import { getBook } from "@/content/stories/registry";

interface GeneratedChapterReaderProps {
  bookId: string;
  generatedId: string;
}

/**
 * Reader surface for a Hermes/Kimi-generated chapter. Pulls the chapter
 * out of the persisted `generatedChapters` store by id; redirects to the
 * library when the id is unknown (e.g. the store was reset). Mirrors the
 * curated `ChapterReader` skeleton but without CEFR switching, decisions,
 * or the comprehension quiz — those are curated-only affordances.
 */
export function GeneratedChapterReader({ bookId, generatedId }: GeneratedChapterReaderProps) {
  const router = useRouter();
  const t = useTranslations("reading");
  const chapters = useGeneratedChaptersStore((s) => s.chapters);
  const persistedFontSize = useProfileStore((s) => s.readingFontSize);
  const setLastBook = useProfileStore((s) => s.setLastBook);
  const registerSession = useProfileStore((s) => s.registerSession);

  const chapter = useMemo(
    () => chapters.find((c) => c.id === generatedId && c.bookId === bookId),
    [chapters, bookId, generatedId],
  );

  // Treat opening a generated chapter the same as a curated chapter:
  // streak ticks, lastBook reflects the parent book, basedOnChapter+1 is
  // the displayed number for the Library hero so the user can navigate
  // back via "Continue Chapter".
  useEffect(() => {
    if (!chapter) return;
    registerSession();
    setLastBook(chapter.bookId, chapter.basedOnChapter + 1);
  }, [chapter, registerSession, setLastBook]);

  if (!chapter) {
    // Generated chapter cleared (e.g. reset from Sanctuary). Send the
    // learner back to the curated library rather than crashing.
    if (typeof window !== "undefined") {
      // Defer one frame so router push lands after layout.
      requestAnimationFrame(() => router.replace("/library"));
    }
    return (
      <div className="flex h-full items-center justify-center py-xl text-center">
        <div className="max-w-md">
          <h2 className="mb-md font-h2 text-h2 text-on-surface">
            {t("chapterNotFound")}
          </h2>
          <p className="font-reading-body text-base text-on-surface-variant">
            {t("chapterNotFoundBody")}
          </p>
        </div>
      </div>
    );
  }

  const story = getBook(chapter.bookId);
  const baseChapterHref = `/reading/${chapter.bookId}/${chapter.basedOnChapter}`;

  return (
    <>
      <div data-book-page className="book-page animate-page-open">
      <header className="mb-12">
        <Link
          href={baseChapterHref}
          className="mb-md inline-flex items-center gap-1 font-ui-label text-caption text-on-surface-variant hover:text-primary"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          {t("backToChapter", { n: chapter.basedOnChapter })}
        </Link>
        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary-container/40 px-3 py-1 font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-primary-container">
          <Sparkles size={12} aria-hidden="true" />
          {chapter.provenance === "kimi"
            ? t("kimiBadge")
            : chapter.provenance === "gemini"
              ? t("geminiBadge")
              : t("hermesBadge")}
        </span>
        <h1 className="mb-2 font-h1 text-h1 text-on-surface">{chapter.title}</h1>
        <div className="flex flex-wrap items-center gap-md border-b border-outline-variant pb-md font-caption text-caption text-on-surface-variant">
          <span>
            {story?.author ?? t("agentAuthorFallback")}
          </span>
          <span className="h-1 w-1 rounded-full bg-outline-variant" aria-hidden="true" />
          <span>{chapter.cefr}</span>
          <span className="h-1 w-1 rounded-full bg-outline-variant" aria-hidden="true" />
          <span>{t("paragraphsLabel", { n: chapter.paragraphs.length })}</span>
        </div>
      </header>

      <ChapterContent
        paragraphs={chapter.paragraphs}
        fontSizePx={persistedFontSize}
        chapterId={chapter.id}
      />

      <div className="mt-xl rounded-lg border border-dashed border-outline-variant bg-surface-container-low/40 p-lg">
        <p className="font-caption text-caption italic text-on-surface-variant">
          {t("agentFooter")}{" "}
          <Link href={baseChapterHref} className="text-primary hover:underline">
            {t("backToChapter", { n: chapter.basedOnChapter }).toLowerCase()}
          </Link>
          .
        </p>
      </div>

      <div className="h-32" />
      </div>{/* /book-page */}
    </>
  );
}
