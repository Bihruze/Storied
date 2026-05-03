"use client";

/**
 * Word-level translation lookup. Posts to our own `/api/translate` route,
 * which proxies upstream (currently MyMemory) and adds an in-memory LRU.
 * Going through the server keeps the user's IP and translated-word stream
 * off third-party servers, and lets us swap the upstream provider without
 * touching the frontend.
 *
 * Repeat client-side lookups are cached in localStorage so the second click
 * on the same word is instant and doesn't even hit the proxy.
 */

const CACHE_PREFIX = "storied:translation:";
const ENDPOINT = "/api/translate";

export interface TranslationResult {
  word: string;
  source: string; // language pair, e.g. "en-tr"
  translation: string;
  confidence: number; // 0..1
  fromCache: boolean;
}

const inflight = new Map<string, Promise<TranslationResult | null>>();

function cacheKey(word: string, target: string): string {
  return `${CACHE_PREFIX}${target}:${word.toLowerCase()}`;
}

function readCache(word: string, target: string): TranslationResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(cacheKey(word, target));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TranslationResult;
    return { ...parsed, fromCache: true };
  } catch {
    return null;
  }
}

function writeCache(result: TranslationResult, target: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      cacheKey(result.word, target),
      JSON.stringify({ ...result, fromCache: true }),
    );
  } catch {
    // localStorage may be full or unavailable; we silently degrade.
  }
}

export async function translateWord(
  word: string,
  target: string = "tr",
  source: string = "en",
): Promise<TranslationResult | null> {
  const clean = word.trim().toLowerCase();
  if (!clean || clean.length < 2) return null;

  const cached = readCache(clean, target);
  if (cached) return cached;

  const inflightKey = `${target}:${clean}`;
  const existing = inflight.get(inflightKey);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const params = new URLSearchParams({ word: clean, source, target });
      const res = await fetch(`${ENDPOINT}?${params.toString()}`, { method: "GET" });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        word?: string;
        source?: string;
        translation?: string;
        confidence?: number;
        error?: string;
      };
      if (!data.translation || data.error) return null;
      const result: TranslationResult = {
        word: clean,
        source: data.source ?? `${source}-${target}`,
        translation: data.translation,
        confidence: data.confidence ?? 0.5,
        fromCache: false,
      };
      writeCache(result, target);
      return result;
    } catch {
      return null;
    } finally {
      inflight.delete(inflightKey);
    }
  })();

  inflight.set(inflightKey, promise);
  return promise;
}
