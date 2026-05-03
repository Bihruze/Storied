"use client";

import { useState } from "react";
import { Edit3, Trash2, Check } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useNotesStore, type ParagraphNote as ParagraphNoteEntry } from "@/lib/store/notes";
import { cn } from "@/lib/utils";

interface ParagraphNoteProps {
  chapterId: string;
  paragraphIndex: number;
}

export function ParagraphNote({ chapterId, paragraphIndex }: ParagraphNoteProps) {
  const notes = useNotesStore((s) => s.notes);
  const add = useNotesStore((s) => s.add);
  const remove = useNotesStore((s) => s.remove);

  const existing: ParagraphNoteEntry | undefined = notes.find(
    (n) => n.chapterId === chapterId && n.paragraphIndex === paragraphIndex,
  );

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(existing?.text ?? "");

  const save = () => {
    const text = draft.trim();
    if (!text) return;
    if (existing) remove(existing.id);
    add(chapterId, paragraphIndex, text);
    setOpen(false);
  };

  const del = () => {
    if (existing) remove(existing.id);
    setDraft("");
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setDraft(existing?.text ?? "");
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            // Touch-target compliant (h-9 w-9). On mobile the trigger is
            // always visible at low opacity so the feature is discoverable
            // without a hover surface; on md+ it stays subtle until the
            // paragraph is hovered.
            "absolute -left-9 top-0 inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all md:-left-8 md:top-1 md:h-9 md:w-9",
            existing
              ? "border-primary bg-primary text-on-primary opacity-100"
              : "border-outline-variant bg-surface-container-lowest text-on-surface-variant opacity-60 hover:text-primary md:opacity-0 md:group-hover:opacity-100",
          )}
          aria-label={existing ? "Edit note" : "Add a note"}
          title={existing ? "View / edit your note" : "Add a note on this paragraph"}
        >
          <Edit3 size={12} />
        </button>
      </PopoverTrigger>
      <PopoverContent side="left" align="start" sideOffset={8} className="w-80">
        <p className="mb-2 font-ui-label text-[10px] font-bold uppercase tracking-widest text-primary">
          {existing ? "Your note" : "Add a note"}
        </p>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={4}
          placeholder="Write what struck you about this paragraph…"
          className="w-full resize-none rounded-md border border-outline-variant bg-surface-container-low/40 p-md font-reading-body text-base outline-none transition-colors focus:border-primary focus:bg-surface-container-lowest"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          {existing ? (
            <button
              type="button"
              onClick={del}
              className="flex items-center gap-1 font-ui-label text-caption text-error transition-colors hover:underline"
            >
              <Trash2 size={12} />
              Delete
            </button>
          ) : (
            <span className="font-caption text-caption italic text-on-surface-variant">
              Notes are stored locally.
            </span>
          )}
          <button
            type="button"
            onClick={save}
            disabled={!draft.trim()}
            className="flex items-center gap-1 rounded-md bg-primary px-3 py-1 font-ui-label text-caption font-semibold text-on-primary shadow-soft transition-colors hover:bg-primary/90 disabled:opacity-40"
          >
            <Check size={12} />
            Save
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
