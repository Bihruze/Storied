"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Play } from "lucide-react";
import type { Book } from "@/lib/content/fixtures";

interface LibraryHeroProps {
  /** Featured book to splash. */
  book: Book;
  /** True when the learner has previously opened this book — surfaces a
   *  "Continue Chapter X" CTA instead of "Begin Chapter 1". */
  inProgress?: boolean;
  /** Chapter number to resume from when inProgress is true. */
  currentChapter?: number;
}

export function LibraryHero({ book, inProgress = false, currentChapter = 1 }: LibraryHeroProps) {
  const t = useTranslations("library");
  const targetChapter = inProgress ? currentChapter : 1;

  return (
    <section className="relative h-[400px] w-full overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={book.coverSrc}
          alt={`${book.title} cover`}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-on-background/85 via-on-background/45 to-transparent" />
      </div>
      <div className="relative mx-auto flex h-full max-w-container-max flex-col justify-center px-gutter text-white">
        <span className="mb-2 font-technical text-caption uppercase tracking-widest text-primary-fixed">
          {inProgress ? t("heroContinuing") : t("heroFeatured")}
        </span>
        <h1 className="text-glow mb-lg font-h1 text-h1 leading-tight">
          {book.title.split(" of ").length === 2 ? (
            <>
              {book.title.split(" of ")[0]} of <br />
              {book.title.split(" of ")[1]}
            </>
          ) : (
            book.title
          )}
        </h1>
        <div>
          <Link
            href={`/reading/${book.id}/${targetChapter}`}
            className="inline-flex items-center gap-3 rounded-md bg-primary px-xl py-3 font-ui-label text-ui-label font-bold uppercase tracking-widest text-on-primary shadow-soft-lg transition-all hover:bg-primary/90 active:scale-[0.97]"
          >
            <span>
              {inProgress
                ? t("ctaContinue", { n: targetChapter, total: book.totalChapters })
                : t("ctaBegin", { total: book.totalChapters })}
            </span>
            <Play size={18} className="ml-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
