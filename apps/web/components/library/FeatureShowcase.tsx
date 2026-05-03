"use client";

import { useTranslations } from "next-intl";
import {
  BookPlus,
  Languages,
  MessageSquareQuote,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { useProfileStore } from "@/lib/store/profile";
import { cn } from "@/lib/utils";

interface FeatureCard {
  key: "gloss" | "tutor" | "agent" | "import";
  icon: LucideIcon;
  accent: "primary" | "tertiary" | "secondary" | "amber";
}

const CARDS: FeatureCard[] = [
  { key: "gloss", icon: Languages, accent: "primary" },
  { key: "tutor", icon: MessageSquareQuote, accent: "secondary" },
  { key: "agent", icon: Sparkles, accent: "tertiary" },
  { key: "import", icon: BookPlus, accent: "amber" },
];

const ACCENTS: Record<FeatureCard["accent"], string> = {
  primary: "border-primary/30 bg-primary-container/25 text-on-primary-container",
  secondary: "border-secondary/30 bg-secondary-container/30 text-on-secondary-container",
  tertiary: "border-tertiary/30 bg-tertiary-container/30 text-on-tertiary-container",
  // Tailwind has no `amber-container` token in this project — fall back to
  // the primary fixed pair, which is the warm amber the BookCard badges use.
  amber: "border-primary/30 bg-primary-fixed text-on-primary-fixed",
};

const ICON_TINTS: Record<FeatureCard["accent"], string> = {
  primary: "text-primary",
  secondary: "text-secondary",
  tertiary: "text-tertiary",
  amber: "text-on-primary-fixed",
};

/**
 * Library entry-point hero supplement: four mini-cards explaining what
 * Storied actually does. Renders only until the learner dismisses it
 * — the dismiss flag persists so a returning user is not greeted twice.
 *
 * Lives ABOVE LibraryHero on the library page so first-time visitors
 * land on a "what can I do here" overview rather than just a cover image.
 */
export function FeatureShowcase() {
  const t = useTranslations("library");
  const dismissed = useProfileStore((s) => s.featureShowcaseDismissed);
  const dismiss = useProfileStore((s) => s.dismissFeatureShowcase);

  if (dismissed) return null;

  return (
    <section className="mx-auto max-w-container-max px-gutter pt-lg">
      <div className="relative rounded-xl border border-outline-variant bg-surface-container-lowest p-md shadow-soft sm:p-lg">
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-3 top-3 rounded-full border border-transparent p-1 text-on-surface-variant transition-colors hover:border-outline-variant hover:bg-surface-container hover:text-on-surface"
          aria-label={t("showcaseDismiss")}
        >
          <X size={16} aria-hidden="true" />
        </button>

        <header className="mb-md sm:mb-lg">
          <span className="font-technical text-[10px] font-bold uppercase tracking-widest text-primary">
            {t("showcaseEyebrow")}
          </span>
          <h2 className="mt-1 font-h2 text-h2 text-on-surface">
            {t("showcaseHeading")}
          </h2>
          <p className="mt-1 font-caption text-caption text-on-surface-variant">
            {t("showcaseSubtitle")}
          </p>
        </header>

        <ul className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map(({ key, icon: Icon, accent }) => (
            <li
              key={key}
              className={cn(
                "flex flex-col gap-2 rounded-lg border p-md",
                ACCENTS[accent],
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-lowest/60",
                    ICON_TINTS[accent],
                  )}
                >
                  <Icon size={16} aria-hidden="true" />
                </span>
                <h3 className="font-h2 text-base leading-tight">
                  {t(`showcase.${key}.title`)}
                </h3>
              </div>
              <p className="font-caption text-caption leading-snug opacity-90">
                {t(`showcase.${key}.body`)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
