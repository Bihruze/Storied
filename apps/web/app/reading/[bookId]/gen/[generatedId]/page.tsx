import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { NavSidebar } from "@/components/shell/NavSidebar";
import { GeneratedChapterReader } from "@/components/reading/GeneratedChapterReader";
import { books } from "@/lib/content/fixtures";

/**
 * Reader surface for an agent-generated chapter. The chapter content lives
 * in the client-side `generatedChapters` store (persisted via Zustand to
 * localStorage), so this server route only validates the bookId and renders
 * the client subtree which looks up the chapter by id.
 *
 * Next.js 16: params is a Promise that must be awaited (params is no longer
 * a plain object on the server).
 */
export default async function GeneratedChapterPage({
  params,
}: {
  params: Promise<{ bookId: string; generatedId: string }>;
}) {
  const { bookId, generatedId } = await params;

  const book = books.find((b) => b.id === bookId);
  if (!book) notFound();

  return (
    <AppShell topNavActive="scholar">
      <NavSidebar active="current-tale" />
      <main
        id="main-content"
        data-scroll-container="reading"
        className="custom-scrollbar flex flex-1 justify-center overflow-y-auto bg-surface-container-lowest py-12"
      >
        <div className="relative w-full max-w-[720px] px-4 md:px-8 lg:px-12">
          <GeneratedChapterReader bookId={bookId} generatedId={generatedId} />
        </div>
      </main>
    </AppShell>
  );
}
