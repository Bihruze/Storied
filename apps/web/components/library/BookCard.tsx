"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Book } from "@/lib/content/fixtures";
import { useGeneratedChaptersStore } from "@/lib/store/generatedChapters";

const badgeStyles: Record<Book["badgeVariant"], string> = {
  amber: "bg-primary-fixed text-on-primary-fixed border-primary/20",
  secondary: "bg-secondary-container text-on-secondary-container border-secondary/20",
  tertiary: "bg-tertiary-container text-on-tertiary-container border-tertiary/20",
};

export function BookCard({ book }: { book: Book }) {
  const t = useTranslations("library");
  // Every book in the library now has at least chapter 1 authored, so all
  // cards route directly into the reader. Active books resume at the current
  // chapter; the rest start fresh.
  const targetChapter = book.active && book.currentChapter > 0 ? book.currentChapter : 1;
  const href = `/reading/${book.id}/${targetChapter}`;

  // Surface agent-generated chapters per book. Without this badge the
  // generated chapters were invisible from the library — only reachable
  // by clicking the inline Generate button on the source chapter.
  const generatedCount = useGeneratedChaptersStore(
    (s) => s.chapters.filter((c) => c.bookId === book.id).length,
  );

  return (
    <Link
      href={href}
      className="group block overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest shadow-soft transition-shadow hover:shadow-soft-lg"
    >
      <div className="relative h-64 overflow-hidden">
        <Image
          src={book.coverSrc}
          alt={`${book.title} cover`}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div
          className={cn(
            "absolute right-3 top-3 rounded border px-2 py-0.5 font-ui-label text-[11px] font-bold uppercase tracking-tighter",
            badgeStyles[book.badgeVariant]
          )}
        >
          {book.cefrRange.split(" → ")[1] ?? book.cefrRange}
        </div>
        {generatedCount > 0 && (
          <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary-container/80 px-2 py-0.5 font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-primary-container">
            <Sparkles size={10} aria-hidden="true" />
            {t("generatedBadge", { n: generatedCount })}
          </div>
        )}
      </div>
      <div className="p-md">
        <h3 className="mb-1 font-h2 text-lg text-on-background">{book.title}</h3>
        <p className="mb-md font-caption text-caption text-on-surface-variant">
          {book.author}
        </p>
        <div className="space-y-1">
          <div className="flex justify-between font-technical text-[10px] uppercase tracking-wider text-on-surface-variant">
            <span>{t("progress")}</span>
            <span>{book.progressPct}%</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-surface-container">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${book.progressPct}%` }}
            />
          </div>
        </div>
      </div>
    </Link>
  );
}
