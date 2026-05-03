import { AppShell } from "@/components/shell/AppShell";
import { NavSidebar } from "@/components/shell/NavSidebar";
import { ImportedBookReader } from "@/components/reading/ImportedBookReader";

/**
 * Reader for a Project-Gutenberg-imported book. The chapter content lives in
 * the client-side `importedBooks` store (zustand persist → localStorage), so
 * this server route is a thin shell — the client subtree looks up by id.
 *
 * Next.js 16: params is awaited.
 */
export default async function ImportedBookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AppShell topNavActive="scholar">
      <NavSidebar active="current-tale" />
      <main
        id="main-content"
        data-scroll-container="reading"
        className="custom-scrollbar flex flex-1 justify-center overflow-y-auto bg-surface-container-lowest py-12"
      >
        <div className="relative w-full max-w-[720px] px-4 md:px-8 lg:px-12">
          <ImportedBookReader id={id} />
        </div>
      </main>
    </AppShell>
  );
}
