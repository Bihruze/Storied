"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { User } from "lucide-react";
import { StreakChip } from "./StreakChip";
import { AgentBriefing } from "./AgentBriefing";
import { CommandPaletteTrigger } from "./CommandPalette";
import { cn } from "@/lib/utils";

export type TopNavTab = "library" | "scholar" | "journal";

const tabs: Array<{ id: TopNavTab; href: string; labelKey: "library" | "scholar" | "journal" }> = [
  { id: "library", href: "/library", labelKey: "library" },
  { id: "scholar", href: "/lexicon", labelKey: "scholar" },
  { id: "journal", href: "/journal", labelKey: "journal" },
];

export function TopNav({ active }: { active: TopNavTab }) {
  const t = useTranslations("nav");
  return (
    <nav className="sticky top-0 z-40 h-14 w-full border-b border-outline-variant bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-xl">
        <Link
          href="/library"
          className="font-h2 text-2xl font-bold italic text-primary transition-opacity hover:opacity-80"
        >
          Storied
        </Link>

        <div className="flex items-center gap-xl">
          <div className="flex items-center gap-lg">
            {tabs.map((tab) => (
              <Link
                key={tab.id}
                href={tab.href}
                className={cn(
                  "font-ui-label text-ui-label transition-colors",
                  active === tab.id
                    ? "border-b-2 border-primary pb-1 font-semibold text-primary"
                    : "text-on-surface-variant hover:text-primary"
                )}
              >
                {t(tab.labelKey)}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-md">
            <CommandPaletteTrigger />

            <AgentBriefing />

            <StreakChip />

            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
              aria-label="Account"
            >
              <User size={20} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
