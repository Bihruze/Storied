"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { BookPlus, Loader2, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  importBook,
  searchVolumes,
  type ImportedVolumeSummary,
} from "@/lib/agent";
import { useImportedBooksStore } from "@/lib/store/importedBooks";
import { useProfileStore, type CefrLevel } from "@/lib/store/profile";

const LEVELS: CefrLevel[] = ["A2", "B1", "B2"];

type Stage = "query" | "results";

export function AddBookButton() {
  const t = useTranslations("library");
  const router = useRouter();
  const cefr = useProfileStore((s) => s.cefr);
  const l1 = useProfileStore((s) => s.l1);
  const addImported = useImportedBooksStore((s) => s.add);

  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<Stage>("query");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<CefrLevel>(
    LEVELS.includes(cefr as CefrLevel) ? (cefr as CefrLevel) : "B1",
  );
  const [results, setResults] = useState<ImportedVolumeSummary[]>([]);
  const [pickedId, setPickedId] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setStage("query");
    setQuery("");
    setResults([]);
    setPickedId(null);
    setError(null);
    setPending(false);
  };

  const handleSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setPending(true);
    setError(null);
    try {
      const r = await searchVolumes(trimmed);
      if (r.volumes.length === 0) {
        setError(t("addBookNoResults", { query: trimmed }));
        return;
      }
      setResults(r.volumes);
      setPickedId(r.volumes[0].gutenbergId);
      setStage("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPending(false);
    }
  };

  const handleImport = async () => {
    if (pickedId == null) return;
    setPending(true);
    setError(null);
    try {
      const result = await importBook({
        gutenbergId: pickedId,
        cefr: level,
        userL1: l1,
      });
      const created = addImported({
        gutenbergId: result.volume.gutenbergId,
        title: result.volume.title,
        authors: result.volume.authors,
        languages: result.volume.languages,
        cefr: result.chapter.cefr,
        chapterTitle: result.chapter.title,
        paragraphs: result.chapter.paragraphs,
        provenance: result.chapter.provenance,
      });
      setOpen(false);
      reset();
      router.push(`/reading/imported/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary-container/30 px-4 py-2 font-ui-label text-ui-label text-on-primary-container transition-colors hover:bg-primary-container/50"
        >
          <BookPlus size={16} aria-hidden="true" />
          {t("addBookCta")}
        </button>
      </DialogTrigger>
      <DialogContent>
        <div className="mb-md flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container/40 text-primary">
            <Sparkles size={18} />
          </div>
          <div>
            <DialogTitle>{t("addBookTitle")}</DialogTitle>
            <DialogDescription className="mt-1">
              {t("addBookSubtitle")}
            </DialogDescription>
          </div>
        </div>

        {stage === "query" ? (
          <>
            <label className="block">
              <span className="mb-1 block font-ui-label text-ui-label text-on-surface">
                {t("addBookSearchLabel")}
              </span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("addBookSearchPlaceholder")}
                disabled={pending}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleSearch();
                }}
                className="w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 font-body text-on-surface outline-none focus:border-primary"
                autoFocus
              />
            </label>

            <div className="mt-md">
              <span className="mb-1 block font-ui-label text-ui-label text-on-surface">
                {t("addBookLevelLabel")}
              </span>
              <div className="flex gap-2">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    disabled={pending}
                    onClick={() => setLevel(lvl)}
                    className={`rounded-full border px-3 py-1 font-technical text-caption font-bold uppercase tracking-widest ${
                      level === lvl
                        ? "border-primary bg-primary-container/60 text-on-primary-container"
                        : "border-outline-variant bg-surface-container-low text-on-surface-variant"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="mt-md rounded-md border border-error/30 bg-error-container/30 px-3 py-2 font-caption text-caption text-on-error-container">
                {error}
              </p>
            )}

            <div className="mt-lg flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={pending}
                className="rounded-md px-3 py-2 font-ui-label text-ui-label text-on-surface-variant"
              >
                {t("addBookCancel")}
              </button>
              <button
                type="button"
                onClick={() => void handleSearch()}
                disabled={pending || query.trim().length === 0}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 font-ui-label text-ui-label text-on-primary disabled:opacity-50"
              >
                {pending && <Loader2 size={14} className="animate-spin" />}
                {pending ? t("addBookSearching") : t("addBookSearchSubmit")}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="mb-2 font-caption text-caption text-on-surface-variant">
              {t("addBookResultsHint", { query })}
            </p>
            <ul
              className="max-h-64 space-y-1 overflow-y-auto rounded-md border border-outline-variant bg-surface-container-low/30 p-2"
              role="radiogroup"
              aria-label={t("addBookResultsLabel")}
            >
              {results.map((v) => {
                const picked = pickedId === v.gutenbergId;
                return (
                  <li key={v.gutenbergId}>
                    <label
                      className={`flex cursor-pointer items-start gap-2 rounded p-2 transition-colors ${
                        picked
                          ? "bg-primary-container/40 text-on-primary-container"
                          : "hover:bg-surface-container"
                      }`}
                    >
                      <input
                        type="radio"
                        name="add-book-volume"
                        checked={picked}
                        onChange={() => setPickedId(v.gutenbergId)}
                        disabled={pending}
                        className="mt-1"
                      />
                      <span className="flex flex-col">
                        <span className="font-ui-label text-ui-label text-on-surface">
                          {v.title}
                        </span>
                        <span className="font-caption text-caption text-on-surface-variant">
                          {v.authors.join(", ") || t("importedUnknownAuthor")} ·
                          Gutenberg #{v.gutenbergId}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>

            {error && (
              <p className="mt-md rounded-md border border-error/30 bg-error-container/30 px-3 py-2 font-caption text-caption text-on-error-container">
                {error}
              </p>
            )}

            <div className="mt-lg flex justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setStage("query");
                  setError(null);
                }}
                disabled={pending}
                className="rounded-md px-3 py-2 font-ui-label text-ui-label text-on-surface-variant"
              >
                {t("addBookBack")}
              </button>
              <button
                type="button"
                onClick={() => void handleImport()}
                disabled={pending || pickedId == null}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 font-ui-label text-ui-label text-on-primary disabled:opacity-50"
              >
                {pending && <Loader2 size={14} className="animate-spin" />}
                {pending ? t("addBookImporting") : t("addBookImportSelected")}
              </button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
