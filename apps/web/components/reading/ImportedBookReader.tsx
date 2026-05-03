"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Sparkles } from "lucide-react";
import { ChapterContent } from "./ChapterContent";
import { useImportedBooksStore } from "@/lib/store/importedBooks";
import { useProfileStore } from "@/lib/store/profile";

/**
 * Reader surface for a public-domain book imported via Project Gutenberg.
 * Looks up the persisted import by id; if the import was cleared (Sanctuary
 * reset, fresh device) we send the learner back to the library rather than
 * crash. Mirrors GeneratedChapterReader but without the back-link to a
 * curated chapter — there is no upstream curated path here.
 */
export function ImportedBookReader({ id }: { id: string }) {
  const router = useRouter();
  const t = useTranslations("reading");
  const tLib = useTranslations("library");
  const book = useImportedBooksStore((s) => s.items.find((b) => b.id === id));
  const persistedFontSize = useProfileStore((s) => s.readingFontSize);
  const registerSession = useProfileStore((s) => s.registerSession);

  useEffect(() => {
    if (book) registerSession();
  }, [book, registerSession]);

  if (!book) {
    if (typeof window !== "undefined") {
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

  const badge =
    book.provenance === "kimi"
      ? tLib("importedKimiBadge")
      : book.provenance === "gemini"
        ? tLib("importedGeminiBadge")
        : tLib("importedRawBadge");

  return (
    <>
      <div data-book-page className="book-page animate-page-open">
      <header className="mb-12">
        <Link
          href="/library"
          className="mb-md inline-flex items-center gap-1 font-ui-label text-caption text-on-surface-variant hover:text-primary"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          {tLib("library")}
        </Link>
        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary-container/40 px-3 py-1 font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-primary-container">
          <Sparkles size={12} aria-hidden="true" />
          {badge}
        </span>
        <h1 className="mb-2 font-h1 text-h1 text-on-surface">
          {book.chapterTitle}
        </h1>
        <div className="flex flex-wrap items-center gap-md border-b border-outline-variant pb-md font-caption text-caption text-on-surface-variant">
          <span>{book.authors.join(", ") || tLib("importedUnknownAuthor")}</span>
          <span className="h-1 w-1 rounded-full bg-outline-variant" aria-hidden="true" />
          <span>{book.cefr}</span>
          <span className="h-1 w-1 rounded-full bg-outline-variant" aria-hidden="true" />
          <span>{t("paragraphsLabel", { n: book.paragraphs.length })}</span>
          <span className="h-1 w-1 rounded-full bg-outline-variant" aria-hidden="true" />
          <a
            href={`https://www.gutenberg.org/ebooks/${book.gutenbergId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Project Gutenberg #{book.gutenbergId}
          </a>
        </div>
      </header>

      <ChapterContent
        paragraphs={book.paragraphs}
        fontSizePx={persistedFontSize}
        chapterId={book.id}
      />

      <div className="h-32" />
      </div>{/* /book-page */}
    </>
  );
}
