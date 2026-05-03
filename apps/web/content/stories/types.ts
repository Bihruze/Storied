/**
 * Shared shape for every story in the library.
 * Each book lives in its own folder and exports a `BookContent` matching this
 * interface; the registry at `content/stories/registry.ts` indexes them by id.
 */

import type { Paragraph } from "@/components/reading/ChapterContent";
import type { DecisionOption } from "@/components/reading/DecisionPoint";
import type { CharacterInfo } from "@/components/reading/CharacterCard";
import type { SceneInfo } from "@/components/reading/ScenePanel";
import type { CefrLevel } from "@/lib/tutor/transferErrors";

export interface ChapterMeta {
  id: string;
  bookId: string;
  number: number;
  title: string;
  author: string;
  readMinutes: number;
  complexity: string;
  status: "available" | "locked" | "preview";
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface ChapterData {
  meta: ChapterMeta;
  paragraphsByLevel: Record<CefrLevel, Paragraph[]>;
  decision: { question: string; options: DecisionOption[] };
  quiz?: QuizQuestion[];
}

export interface BookContent {
  id: string;
  title: string;
  author: string;
  description: string;
  cefrRange: string;
  totalChapters: number;
  primaryCharacterId: string;
  characters: Record<string, CharacterInfo>;
  scene: SceneInfo;
  chapters: Record<number, ChapterData>;
}
