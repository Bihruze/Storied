"use client";

import { useEffect } from "react";
import { useProfileStore } from "@/lib/store/profile";

/**
 * Mounts the theme preference to the html element so Tailwind dark: variants
 * activate. Listens to OS-level prefers-color-scheme when the user has chosen
 * "system".
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useProfileStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    const apply = (dark: boolean) => {
      if (dark) root.classList.add("dark");
      else root.classList.remove("dark");
    };

    if (theme === "dark") {
      apply(true);
      return;
    }
    if (theme === "light") {
      apply(false);
      return;
    }

    // theme === "system" — track OS-level preference
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    apply(mql.matches);
    const onChange = (e: MediaQueryListEvent) => apply(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [theme]);

  return <>{children}</>;
}
