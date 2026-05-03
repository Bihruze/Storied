"use client";

import { AppShell } from "@/components/shell/AppShell";
import { NavSidebar } from "@/components/shell/NavSidebar";
import { LibraryHero } from "@/components/library/LibraryHero";
import { BookGrid } from "@/components/library/BookGrid";
import { TodaysBrief } from "@/components/library/TodaysBrief";
import { AddBookButton } from "@/components/library/AddBookButton";
import { ImportedBooksSection } from "@/components/library/ImportedBooksSection";
import { FeatureShowcase } from "@/components/library/FeatureShowcase";
import { AgentDailyPlan } from "@/components/library/AgentDailyPlan";
import { AgentBookRecommendation } from "@/components/library/AgentBookRecommendation";
import { books } from "@/lib/content/fixtures";
import { useProfileStore } from "@/lib/store/profile";

export default function LibraryPage() {
  // The active book is whatever the learner most-recently opened. If they
  // haven't opened anything yet, fall back to the first book in the library
  // as a featured story (CTA reads "Begin Chapter 1").
  const lastBookId = useProfileStore((s) => s.lastBookId);
  const lastChapterNumber = useProfileStore((s) => s.lastChapterNumber);

  const lastBook = lastBookId ? books.find((b) => b.id === lastBookId) : null;
  const featured = lastBook ?? books[0];
  const isContinuing = !!lastBook;
  const featuredChapter =
    isContinuing && lastChapterNumber ? lastChapterNumber : 1;
  const collection = books.filter((b) => b.id !== featured.id);

  return (
    <AppShell topNavActive="library">
      <NavSidebar active="manuscripts" />
      <main id="main-content" className="flex-1 pb-32">
        <FeatureShowcase />
        <AgentDailyPlan />
        <AgentBookRecommendation />
        <LibraryHero
          book={featured}
          inProgress={isContinuing}
          currentChapter={featuredChapter}
        />
        <TodaysBrief />
        <div className="mx-auto flex max-w-container-max justify-end px-gutter pt-md">
          <AddBookButton />
        </div>
        <ImportedBooksSection />
        <BookGrid books={collection} />
      </main>
    </AppShell>
  );
}
