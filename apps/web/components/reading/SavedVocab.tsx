"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useVocabStore } from "@/lib/store/vocab";

export function SavedVocab({ chapterId }: { chapterId: string }) {
  // Select the stable underlying entries object; derive the filtered view in
  // userland so we never hand Zustand a new reference per render.
  const entriesObject = useVocabStore((s) => s.entries);
  const entries = useMemo(
    () =>
      Object.values(entriesObject)
        .filter((e) => e.id.startsWith(`${chapterId}:`))
        .sort((a, b) => b.addedAt - a.addedAt),
    [entriesObject, chapterId],
  );

  return (
    <div className="space-y-md">
      <div className="flex items-center justify-between">
        <h3 className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
          Saved in this chapter
        </h3>
        <Link
          href="/lexicon"
          className="font-ui-label text-[10px] font-bold text-primary hover:underline"
        >
          View All
        </Link>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-md border border-dashed border-outline-variant bg-surface-container-low/50 p-md text-caption italic text-on-surface-variant">
          Words you save while reading appear here.
        </p>
      ) : (
        <ul className="space-y-2">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="group flex cursor-pointer items-center justify-between rounded-md border border-outline-variant bg-surface-container-lowest p-3 transition-colors hover:bg-surface"
            >
              <div className="flex flex-col">
                <span className="font-ui-label text-ui-label font-semibold text-on-surface">
                  {entry.word}
                </span>
                <span className="text-[10px] text-on-surface-variant">
                  {entry.translation}
                </span>
              </div>
              <Bookmark
                size={16}
                className="text-primary"
                fill="currentColor"
                strokeWidth={0}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
