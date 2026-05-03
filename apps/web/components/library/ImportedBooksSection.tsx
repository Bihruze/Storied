"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { BookOpen, Sparkles, X } from "lucide-react";
import { useImportedBooksStore } from "@/lib/store/importedBooks";

export function ImportedBooksSection() {
  const t = useTranslations("library");
  const items = useImportedBooksStore((s) => s.items);
  const remove = useImportedBooksStore((s) => s.remove);

  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-container-max px-gutter pb-xl">
      <div className="mb-6 flex items-center gap-2">
        <Sparkles size={16} className="text-primary" aria-hidden="true" />
        <h2 className="font-h2 text-lg text-on-background">
          {t("importedHeading")}
        </h2>
        <span className="font-caption text-caption text-on-surface-variant">
          ({items.length})
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-md md:grid-cols-2 lg:grid-cols-3">
        {items.map((book) => (
          <li key={book.id} className="relative">
            <Link
              href={`/reading/imported/${book.id}`}
              className="group flex h-full flex-col gap-2 rounded-lg border border-primary/20 bg-surface-container-lowest p-md shadow-soft transition-shadow hover:shadow-soft-lg"
            >
              <div className="flex items-start justify-between gap-2 pr-6">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-container/40 px-2 py-0.5 font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-primary-container">
                  <Sparkles size={10} aria-hidden="true" />
                  {book.provenance === "raw"
                    ? t("importedRawBadge")
                    : book.provenance === "gemini"
                      ? t("importedGeminiBadge")
                      : t("importedKimiBadge")}
                </span>
                <span className="font-technical text-[10px] uppercase tracking-widest text-on-surface-variant">
                  {book.cefr}
                </span>
              </div>
              <h3 className="font-h2 text-base leading-tight text-on-background">
                {book.title}
              </h3>
              <p className="font-caption text-caption text-on-surface-variant">
                {book.authors.join(", ") || t("importedUnknownAuthor")}
              </p>
              <span className="mt-auto inline-flex items-center gap-1 font-ui-label text-caption text-primary group-hover:underline">
                <BookOpen size={12} aria-hidden="true" />
                {t("importedOpen")}
              </span>
            </Link>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (window.confirm(t("importedRemoveConfirm", { title: book.title }))) {
                  remove(book.id);
                }
              }}
              aria-label={t("importedRemove")}
              title={t("importedRemove")}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-transparent bg-surface-container-lowest/80 text-on-surface-variant transition-colors hover:border-error/40 hover:bg-error-container/40 hover:text-error"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
