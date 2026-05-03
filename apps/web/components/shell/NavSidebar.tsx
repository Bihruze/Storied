"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { BookOpen, Library, SpellCheck, Settings } from "lucide-react";
import { sherlockChapters } from "@/lib/content/fixtures";
import { useProfileStore } from "@/lib/store/profile";
import { cn } from "@/lib/utils";

export type SidebarItem =
  | "current-tale"
  | "manuscripts"
  | "lexicon"
  | "sanctuary";

// Current Tale points to whichever chapter is currently in-progress.
// Falls back to the first available chapter if none is active.
const inProgress =
  sherlockChapters.find((c) => c.status === "in-progress") ??
  sherlockChapters.find((c) => c.status !== "locked") ??
  sherlockChapters[0];

const currentTaleHref = inProgress
  ? `/reading/${inProgress.bookId}/${inProgress.number}`
  : "/library";

const itemMeta: Array<{
  id: SidebarItem;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  /** Translation key under the `nav.*` namespace */
  labelKey: "currentTale" | "manuscripts" | "lexicon" | "sanctuary";
}> = [
  { id: "current-tale", href: currentTaleHref, icon: BookOpen, labelKey: "currentTale" },
  { id: "manuscripts", href: "/library", icon: Library, labelKey: "manuscripts" },
  { id: "lexicon", href: "/lexicon", icon: SpellCheck, labelKey: "lexicon" },
  { id: "sanctuary", href: "/sanctuary", icon: Settings, labelKey: "sanctuary" },
];

interface NavSidebarProps {
  active: SidebarItem;
  /** Optional override; otherwise the sidebar reads cefr+description from
   *  the profile store so the displayed level reflects onboarding state. */
  user?: {
    name: string;
    level: string;
    description: string;
    avatarSrc?: string;
  };
}

export function NavSidebar({ active, user: userOverride }: NavSidebarProps) {
  const t = useTranslations("nav");
  const cefr = useProfileStore((s) => s.cefr);
  const description = useProfileStore((s) => s.description);
  const user =
    userOverride ?? {
      name: `${cefr} Level`,
      level: cefr,
      description,
      avatarSrc: undefined,
    };

  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-128px)] w-60 shrink-0 flex-col border-r border-outline-variant bg-surface px-md py-lg md:flex">
      <div className="px-md mb-lg">
        <div className="mb-1 flex items-center gap-3">
          <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-primary-container bg-surface-container">
            {user.avatarSrc ? (
              <Image
                src={user.avatarSrc}
                alt={user.name}
                width={40}
                height={40}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-ui-label text-on-surface-variant">
                {user.level}
              </div>
            )}
          </div>
          <div>
            <div className="font-ui-label text-ui-label font-bold text-on-background">
              {user.name}
            </div>
            <div className="text-caption text-on-surface-variant">
              {user.description}
            </div>
          </div>
        </div>
      </div>

      <nav className="space-y-1">
        {itemMeta.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-md py-3 transition-all duration-200",
                isActive
                  ? "border border-outline-variant bg-surface-container-lowest text-primary shadow-soft"
                  : "text-on-surface-variant hover:bg-surface-container"
              )}
            >
              <Icon size={20} className={isActive ? "text-primary" : ""} />
              <span className="font-ui-label text-ui-label">{t(item.labelKey)}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
