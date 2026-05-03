"use client";

import { useTranslations } from "next-intl";

/**
 * Localized skip-to-content link rendered at the top of the body. Hidden
 * by default and revealed only when focused (Tab as the first action on
 * any page). Targets `#main-content` which is set on each route's <main>.
 */
export function SkipLink() {
  const t = useTranslations("nav");
  return (
    <a
      href="#main-content"
      className="sr-only fixed left-2 top-2 z-50 rounded-md bg-primary px-md py-2 font-ui-label text-ui-label font-semibold text-on-primary shadow-soft-lg focus:not-sr-only focus:outline-none focus:ring-2 focus:ring-on-primary"
    >
      {t("skipToContent")}
    </a>
  );
}
