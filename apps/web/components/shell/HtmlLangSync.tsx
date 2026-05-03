"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";
import { useProfileStore } from "@/lib/store/profile";

/**
 * Keep `<html lang>` and `<html dir>` synchronised with the active UI
 * locale and the learner's L1.
 *
 * - `lang` mirrors the UI locale (next-intl) so screen readers pick the
 *   right TTS voice for chrome strings, then the L1 takes over for any
 *   inline `<span lang="tr">` etc. inside content.
 * - `dir` flips between `ltr` and `rtl` based on the UI locale (Arabic →
 *   rtl); profile.l1 is irrelevant here since the chapter prose is always
 *   English-LTR even when the learner's L1 is Arabic.
 */
const RTL_LOCALES = new Set(["ar", "fa", "he", "ur"]);

export function HtmlLangSync() {
  const locale = useLocale();
  const l1 = useProfileStore((s) => s.l1);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const lang = locale || l1 || "en";
    const dir = RTL_LOCALES.has(locale) ? "rtl" : "ltr";
    if (document.documentElement.lang !== lang) {
      document.documentElement.lang = lang;
    }
    if (document.documentElement.dir !== dir) {
      document.documentElement.dir = dir;
    }
  }, [locale, l1]);

  return null;
}
