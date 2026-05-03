/**
 * next-intl server-side locale resolver.
 *
 * Reads the active UI locale from the `storied-locale` cookie. The cookie
 * is set client-side from Sanctuary when the learner picks a UI language;
 * the same value flows through `<HtmlLangSync>` to keep `<html lang>` in
 * step. Falls back to "en" when nothing is set so the first visit lands
 * on the English UI even if the learner's L1 is Turkish.
 */

import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

const SUPPORTED_LOCALES = ["en", "tr", "ar"] as const;
type Locale = (typeof SUPPORTED_LOCALES)[number];

function isSupported(value: string | undefined): value is Locale {
  return value !== undefined && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("storied-locale")?.value;
  const locale: Locale = isSupported(cookieLocale) ? cookieLocale : "en";

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
