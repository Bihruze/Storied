import Link from "next/link";
import { CheckCircle2, BookOpen, Lock, GraduationCap } from "lucide-react";
import type { Chapter } from "@/lib/content/fixtures";
import { cn } from "@/lib/utils";

interface ChapterSidebarProps {
  bookId: string;
  chapters: Chapter[];
  activeChapterNumber: number;
  cefr: string;
  progressPct: number;
}

export function ChapterSidebar({
  bookId,
  chapters,
  activeChapterNumber,
  cefr,
  progressPct,
}: ChapterSidebarProps) {
  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-128px)] w-60 shrink-0 flex-col border-r border-outline-variant bg-surface px-md py-lg md:flex">
      <h3 className="mb-lg px-2 font-ui-label text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
        Table of Contents
      </h3>
      <nav className="custom-scrollbar space-y-1 overflow-y-auto">
        {chapters.map((ch) => {
          const isActive = ch.number === activeChapterNumber;
          const isLocked = ch.status === "locked";
          const Icon =
            ch.status === "completed" ? CheckCircle2 : isLocked ? Lock : BookOpen;

          if (isLocked) {
            return (
              <div
                key={ch.id}
                className="flex cursor-not-allowed items-center justify-between rounded-md px-md py-3 text-on-surface-variant/50"
              >
                <span className="font-ui-label text-ui-label">
                  {ch.number}. {ch.title}
                </span>
                <Icon size={18} />
              </div>
            );
          }

          return (
            <Link
              key={ch.id}
              href={`/reading/${bookId}/${ch.number}`}
              className={cn(
                "flex items-center justify-between rounded-md px-md py-3 transition-all",
                isActive
                  ? "border border-outline-variant bg-surface-container-lowest text-primary shadow-soft"
                  : "text-on-surface-variant hover:bg-surface-container"
              )}
            >
              <span
                className={cn(
                  "font-ui-label text-ui-label",
                  isActive && "font-semibold"
                )}
              >
                {ch.number}. {ch.title}
              </span>
              <Icon
                size={18}
                className={
                  ch.status === "completed"
                    ? "text-tertiary"
                    : isActive
                    ? "text-primary"
                    : ""
                }
              />
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-lg border border-outline-variant bg-surface-container-high p-md">
        <div className="mb-2 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/20 bg-primary-fixed">
            <GraduationCap size={20} className="text-primary" />
          </div>
          <div>
            <p className="font-ui-label text-[11px] font-bold uppercase tracking-tighter text-on-surface-variant">
              {cefr} Level
            </p>
            <p className="text-caption text-on-surface-variant/70">
              Scholar Progress
            </p>
          </div>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-outline-variant">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </aside>
  );
}
