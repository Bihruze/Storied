import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { Chapter } from "@/lib/content/fixtures";
import { AppShell } from "@/components/shell/AppShell";
import { ChapterSidebar } from "@/components/reading/ChapterSidebar";
import { ChapterReader } from "@/components/reading/ChapterReader";
import { CharacterCard } from "@/components/reading/CharacterCard";
import { ScenePanel } from "@/components/reading/ScenePanel";
import { SavedVocab } from "@/components/reading/SavedVocab";
import { books, sherlockChapters, images } from "@/lib/content/fixtures";
import { getBook, getBookChapter } from "@/content/stories/registry";

export default async function ReadingPage({
  params,
}: {
  params: Promise<{ bookId: string; chapterId: string }>;
}) {
  const { bookId, chapterId } = await params;

  const book = books.find((b) => b.id === bookId);
  if (!book) notFound();

  const story = getBook(bookId);
  if (!story) {
    const t = await getTranslations("reading");
    return (
      <AppShell topNavActive="scholar">
        <main className="flex flex-1 items-center justify-center px-gutter py-xl">
          <div className="max-w-md text-center">
            <h1 className="mb-md font-h1 text-h1 text-on-surface">
              {t("comingSoon")}
            </h1>
            <p className="font-reading-body text-base text-on-surface-variant">
              {t("comingSoonBody")}
            </p>
          </div>
        </main>
      </AppShell>
    );
  }

  const chapterNumber = Number(chapterId) || 1;
  const chapter = getBookChapter(bookId, chapterNumber);

  // Build a chapter list for the sidebar from the book's chapter index.
  const chapterList: Chapter[] = Object.values(story.chapters)
    .sort((a, b) => a.meta.number - b.meta.number)
    .map((c) => ({
      id: c.meta.id,
      bookId,
      number: c.meta.number,
      title: c.meta.title,
      status:
        c.meta.status === "locked"
          ? "locked"
          : c.meta.number < chapterNumber
            ? "completed"
            : c.meta.number === chapterNumber
              ? "in-progress"
              : "locked",
    }));

  // Sherlock has hand-curated chapter list with completion states; reuse it
  // when rendering that book to preserve the demo TOC.
  const chapters = bookId === "sherlock-bohemia" ? sherlockChapters : chapterList;

  const primaryCharacter = story.characters[story.primaryCharacterId];
  const character = primaryCharacter ?? Object.values(story.characters)[0];
  const portraitSrc = character?.portraitSrc || images.sherlockPortrait;
  const scene = story.scene;

  const totalChapters = chapters.length;
  const progressPct = Math.round((chapterNumber / totalChapters) * 100);

  return (
    <AppShell topNavActive="scholar">
      <ChapterSidebar
        bookId={bookId}
        chapters={chapters}
        activeChapterNumber={chapterNumber}
        cefr="B1"
        progressPct={progressPct}
      />

      <main
        id="main-content"
        data-scroll-container="reading"
        className="custom-scrollbar flex flex-1 justify-center overflow-y-auto bg-surface-container-lowest py-12"
      >
        <div className="relative w-full max-w-[720px] px-4 md:px-8 lg:px-12">
          <ChapterReader
            bookId={bookId}
            chapterNumber={chapterNumber}
            characterPortraitSrc={portraitSrc}
          />
        </div>
      </main>

      <aside className="custom-scrollbar hidden w-80 shrink-0 flex-col gap-8 overflow-y-auto border-l border-outline-variant bg-surface px-lg py-lg lg:flex">
        {character && (
          <CharacterCard character={{ ...character, portraitSrc }} />
        )}
        <ScenePanel scene={scene} />
        <SavedVocab chapterId={chapter?.meta.id ?? ""} />
      </aside>
    </AppShell>
  );
}
