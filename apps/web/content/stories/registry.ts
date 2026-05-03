/**
 * Story registry — single source of truth for all books in the library.
 * Reading page + agent backend dispatch off this.
 */

import type { BookContent, ChapterData } from "./types";
import { sherlockBohemia } from "./sherlock-bohemia/book";
import { prideAndPrejudice } from "./pride-prejudice";
import { greatGatsby } from "./great-gatsby";
import { aliceWonderland } from "./alice-wonderland";
import { poeTellTaleHeart } from "./poe-tell-tale-heart";

export const stories: Record<string, BookContent> = {
  [sherlockBohemia.id]: sherlockBohemia,
  [prideAndPrejudice.id]: prideAndPrejudice,
  [greatGatsby.id]: greatGatsby,
  [aliceWonderland.id]: aliceWonderland,
  [poeTellTaleHeart.id]: poeTellTaleHeart,
};

export function getBook(bookId: string): BookContent | null {
  return stories[bookId] ?? null;
}

export function getBookChapter(
  bookId: string,
  chapterNumber: number,
): ChapterData | null {
  return stories[bookId]?.chapters[chapterNumber] ?? null;
}

export function listBooks(): BookContent[] {
  return Object.values(stories);
}
