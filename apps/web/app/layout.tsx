import type { Metadata } from "next";
import { Newsreader, Inter, Space_Grotesk } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { ThemeProvider } from "@/components/shell/ThemeProvider";
import { HtmlLangSync } from "@/components/shell/HtmlLangSync";
import { SkipLink } from "@/components/shell/SkipLink";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";
import "./globals.css";

// `latin-ext` is required for Turkish glyphs (ş, ğ, İ, ı). Without it the
// browser silently falls back to Georgia / system fonts on those code
// points, breaking kerning + visual consistency between the body serif and
// the UI sans. Cost: ~10–20 KB extra per font.
const newsreader = Newsreader({
  subsets: ["latin", "latin-ext"],
  variable: "--font-newsreader",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-space-grotesk",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Storied — adaptive English through stories",
  description:
    "Learn English by reading interactive literary fiction with characters who adapt to your level and remember you across sessions.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Resolve the active UI locale + its message bundle on the server so the
  // first paint already has localized chrome and we don't flash English to
  // a Turkish user on every reload. The cookie is read by `i18n/request.ts`.
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${newsreader.variable} ${inter.variable} ${spaceGrotesk.variable}`}
    >
      <body className="min-h-screen bg-surface text-on-surface antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
        <ThemeProvider>
          <HtmlLangSync />
          {/* Skip link — first focusable element so keyboard users can jump
              past the global TopNav / sidebar on every route. Each page's
              main scroll container carries id="main-content". Localized so
              TR users see "İçeriğe atla" on the keyboard reveal. */}
          <SkipLink />
          {children}
          {/* Mounted at the root so a fresh user landing on /sanctuary or
              /lexicon still sees the level probe. The modal self-gates
              on profile.hasOnboarded. */}
          <OnboardingModal />
        </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
