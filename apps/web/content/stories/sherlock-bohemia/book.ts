/**
 * Sherlock Holmes book wrapper — adapts the legacy `chapters.ts` exports
 * to the unified BookContent shape consumed by the story registry.
 */

import type { BookContent } from "../types";
import { chapters as sherlockChapters, sherlockHolmesCharacter, bakerStreetSceneInfo } from "./chapters";
import { images } from "@/lib/content/fixtures";

const BOOK_ID = "sherlock-bohemia";

export const sherlockBohemia: BookContent = {
  id: BOOK_ID,
  title: "The Adventures of Sherlock Holmes",
  author: "Sir Arthur Conan Doyle",
  description:
    "Four chapters from 221B Baker Street. Cold deduction, foggy streets, and a woman who outwits the Great Detective.",
  cefrRange: "A2 → B1 (B2 ch.3)",
  totalChapters: 4,
  primaryCharacterId: "sherlock-holmes",
  characters: {
    "sherlock-holmes": { ...sherlockHolmesCharacter, portraitSrc: images.sherlockPortrait },
  },
  scene: { ...bakerStreetSceneInfo, imageSrc: images.bakerStreetFog },
  chapters: sherlockChapters,
};
