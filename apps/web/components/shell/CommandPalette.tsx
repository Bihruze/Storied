"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  BookOpen,
  Library,
  SpellCheck,
  ScrollText,
  Mic,
  Settings,
  Sun,
  Moon,
  MonitorCog,
  GraduationCap,
  RotateCcw,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  useProfileStore,
  type CefrLevel,
  type ThemePreference,
} from "@/lib/store/profile";
import { cn } from "@/lib/utils";

type IconCmp = React.ComponentType<{ size?: number; className?: string }>;

interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  group: "Navigate" | "Reading level" | "Theme" | "Profile";
  icon: IconCmp;
  perform: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const setLevel = useProfileStore((s) => s.setLevel);
  const setTheme = useProfileStore((s) => s.setTheme);
  const reset = useProfileStore((s) => s.reset);

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const items: CommandItem[] = useMemo(() => {
    const go = (path: string) => () => {
      router.push(path);
      onOpenChange(false);
    };
    const setLvl = (cefr: CefrLevel, hint: string) => () => {
      setLevel(cefr, hint);
      onOpenChange(false);
    };
    const setT = (t: ThemePreference) => () => {
      setTheme(t);
      onOpenChange(false);
    };
    return [
      { id: "nav-library", group: "Navigate", icon: Library, label: "Open Library", hint: "Your manuscripts", perform: go("/library") },
      { id: "nav-reading", group: "Navigate", icon: BookOpen, label: "Continue current chapter", hint: "Sherlock — A Scandal in Bohemia", perform: go("/reading/sherlock-bohemia/3") },
      { id: "nav-speaking", group: "Navigate", icon: Mic, label: "Open Shadowing Practice", hint: "Speak with the Great Detective", perform: go("/speaking") },
      { id: "nav-lexicon", group: "Navigate", icon: SpellCheck, label: "Open Lexicon", hint: "Flashcards + spaced repetition", perform: go("/lexicon") },
      { id: "nav-journal", group: "Navigate", icon: ScrollText, label: "Open Journal", hint: "Progress + weak spots", perform: go("/journal") },
      { id: "nav-sanctuary", group: "Navigate", icon: Settings, label: "Open Sanctuary", hint: "Settings + reset", perform: go("/sanctuary") },

      { id: "lvl-a2", group: "Reading level", icon: GraduationCap, label: "Render at A2 — Elementary", perform: setLvl("A2", "Elementary") },
      { id: "lvl-b1", group: "Reading level", icon: GraduationCap, label: "Render at B1 — Intermediate", perform: setLvl("B1", "Intermediate Scholar") },
      { id: "lvl-b2", group: "Reading level", icon: GraduationCap, label: "Render at B2 — Upper intermediate", perform: setLvl("B2", "Upper Intermediate") },

      { id: "thm-system", group: "Theme", icon: MonitorCog, label: "Theme — System", perform: setT("system") },
      { id: "thm-light", group: "Theme", icon: Sun, label: "Theme — Light", perform: setT("light") },
      { id: "thm-dark", group: "Theme", icon: Moon, label: "Theme — Dark", perform: setT("dark") },

      {
        id: "prof-reset",
        group: "Profile",
        icon: RotateCcw,
        label: "Reset profile and progress…",
        hint: "Opens Sanctuary",
        perform: () => {
          if (typeof window !== "undefined" && window.confirm("Reset all profile, vocabulary, and tutor data?")) {
            reset();
            router.push("/library");
            onOpenChange(false);
          }
        },
      },
    ];
  }, [router, setLevel, setTheme, reset, onOpenChange]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.hint?.toLowerCase().includes(q) ||
        it.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  // Derived during render so it never lags behind the filter
  const clampedIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(Math.min(clampedIndex + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(Math.max(clampedIndex - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[clampedIndex]?.perform();
    }
  };

  // Group items for display
  const grouped: Record<string, CommandItem[]> = {};
  filtered.forEach((it) => {
    if (!grouped[it.group]) grouped[it.group] = [];
    grouped[it.group].push(it);
  });

  let runningIdx = -1;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onKeyDown={onKeyDown}
        className="max-w-xl p-0 sm:max-w-2xl"
      >
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <div className="flex items-center gap-2 border-b border-outline-variant px-md py-3">
          <Search size={16} className="text-on-surface-variant" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a page, change level, switch theme…"
            className="flex-1 bg-transparent font-ui-label text-base outline-none placeholder:text-on-surface-variant/60"
            aria-label="Command query"
          />
          <kbd className="rounded bg-surface-container px-1.5 py-0.5 font-technical text-[10px] text-on-surface-variant">
            esc
          </kbd>
        </div>

        <div className="max-h-[420px] overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <p className="px-md py-4 font-caption text-caption italic text-on-surface-variant">
              Nothing matches “{query}”.
            </p>
          ) : (
            Object.entries(grouped).map(([group, list]) => (
              <div key={group} className="mb-1 last:mb-0">
                <p className="px-md pb-1 pt-2 font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                  {group}
                </p>
                <ul>
                  {list.map((it) => {
                    runningIdx++;
                    const isActive = runningIdx === clampedIndex;
                    const Icon = it.icon;
                    return (
                      <li key={it.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(runningIdx)}
                          onClick={() => it.perform()}
                          className={cn(
                            "flex w-full items-center gap-3 px-md py-2 text-left transition-colors",
                            isActive
                              ? "bg-primary-container/30 text-on-surface"
                              : "text-on-surface hover:bg-surface-container"
                          )}
                        >
                          <Icon
                            size={16}
                            className={isActive ? "text-primary" : "text-on-surface-variant"}
                          />
                          <span className="flex-1 font-ui-label text-ui-label">
                            {it.label}
                          </span>
                          {it.hint && (
                            <span className="font-caption text-caption italic text-on-surface-variant">
                              {it.hint}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-outline-variant px-md py-2 text-[10px] text-on-surface-variant">
          <span className="font-caption">
            <kbd className="rounded bg-surface-container px-1 font-technical">↑↓</kbd> to move ·{" "}
            <kbd className="rounded bg-surface-container px-1 font-technical">↵</kbd> to choose
          </span>
          <span className="font-technical uppercase tracking-widest">{filtered.length} result{filtered.length === 1 ? "" : "s"}</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Renders the "Search archives" pill button in the TopNav and owns the palette
 * dialog state. Self-contained client component so server-rendered TopNav can
 * embed it without leaking function props across the boundary.
 *
 * Listens globally for ⌘K / Ctrl+K and toggles the palette.
 * The `key` on the inner palette forces a fresh state machine each time the
 * palette opens (so query and active index reset).
 */
export function CommandPaletteTrigger() {
  const [open, setOpen] = useState(false);
  const [openCount, setOpenCount] = useState(0);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => {
          if (!o) setOpenCount((n) => n + 1);
          return !o;
        });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const requestOpen = () => {
    setOpenCount((n) => n + 1);
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={requestOpen}
        className="flex h-9 items-center gap-2 rounded-full border border-outline-variant bg-surface-container-low px-md text-caption text-on-surface-variant transition-colors hover:bg-surface-container"
        aria-label="Open command palette"
      >
        <Search size={14} />
        <span className="hidden md:inline">Search archives</span>
        <kbd className="ml-2 hidden rounded bg-surface-container px-1.5 py-0.5 font-technical text-[10px] md:inline">
          ⌘K
        </kbd>
      </button>
      <CommandPalette key={openCount} open={open} onOpenChange={setOpen} />
    </>
  );
}
