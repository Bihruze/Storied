"use client";

import { useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";
import { BookCard } from "./BookCard";
import type { Book } from "@/lib/content/fixtures";

export function BookGrid({ books }: { books: Book[] }) {
  const t = useTranslations("library");
  return (
    <section className="mx-auto max-w-container-max px-gutter py-xl">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="font-h2 text-h2 text-on-background">
          {t("gridHeading")}
        </h2>
        <button
          type="button"
          className="flex items-center gap-1 font-ui-label text-ui-label font-semibold text-primary hover:underline"
        >
          {t("viewAll")} <ChevronRight size={14} />
        </button>
      </div>
      <div className="grid grid-cols-1 gap-lg md:grid-cols-3">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </section>
  );
}
