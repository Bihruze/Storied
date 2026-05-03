/**
 * Server-side proxy for the word-level translation lookup.
 *
 * The browser used to hit api.mymemory.translated.net directly, which leaked
 * each translated word to a third party along with the user's IP and
 * referrer. Routing through here lets us:
 *   - Decouple the client from the upstream provider (swap MyMemory for a
 *     paid translator without touching the frontend).
 *   - Keep an in-memory LRU cache so repeat lookups never hit the upstream.
 *   - Set explicit User-Agent / referer so the upstream's free-tier quota
 *     is attributed to Storied, not anonymous browsers.
 */

import { NextResponse } from "next/server";

export const runtime = "nodejs";

interface CacheEntry {
  value: TranslateResult;
  storedAt: number;
}

interface TranslateResult {
  word: string;
  source: string;
  translation: string;
  confidence: number;
}

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const CACHE_MAX = 500;
const cache = new Map<string, CacheEntry>();

function cacheKey(word: string, source: string, target: string): string {
  return `${source}|${target}|${word.toLowerCase()}`;
}

function readCache(key: string): TranslateResult | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.storedAt > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  // LRU bump: re-insert so this entry is the most-recently-used.
  cache.delete(key);
  cache.set(key, hit);
  return hit.value;
}

function writeCache(key: string, value: TranslateResult): void {
  if (cache.size >= CACHE_MAX) {
    // Evict the oldest entry (first inserted).
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, { value, storedAt: Date.now() });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const word = (url.searchParams.get("word") ?? "").trim().toLowerCase();
  const source = url.searchParams.get("source") ?? "en";
  const target = url.searchParams.get("target") ?? "tr";

  if (!word || word.length < 2) {
    return NextResponse.json(
      { error: "word must be at least 2 characters" },
      { status: 400 },
    );
  }

  const key = cacheKey(word, source, target);
  const cached = readCache(key);
  if (cached) {
    return NextResponse.json({ ...cached, fromCache: true });
  }

  try {
    const upstream = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=${source}|${target}`;
    const res = await fetch(upstream, {
      method: "GET",
      headers: {
        "User-Agent": "Storied/0.1 (https://github.com/storied)",
      },
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json({ error: `upstream ${res.status}` }, { status: 502 });
    }
    const data = (await res.json()) as {
      responseData?: { translatedText?: string; match?: number };
    };
    const t = data.responseData?.translatedText;
    if (!t || t.toLowerCase() === word) {
      return NextResponse.json({ error: "no translation" }, { status: 404 });
    }
    const result: TranslateResult = {
      word,
      source: `${source}-${target}`,
      translation: t,
      confidence: data.responseData?.match ?? 0.5,
    };
    writeCache(key, result);
    return NextResponse.json({ ...result, fromCache: false });
  } catch (err) {
    return NextResponse.json(
      {
        error: "upstream_unreachable",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 502 },
    );
  }
}
