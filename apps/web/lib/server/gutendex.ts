/**
 * Gutendex client — JSON wrapper over Project Gutenberg's catalogue.
 *
 * Used by /api/agent/import-book to discover public-domain literary works.
 * No API key, no billing — Gutendex is the standard read-only public mirror.
 *
 * Endpoints:
 *   GET https://gutendex.com/books/?search=<query>&languages=<lang>
 *   GET <volume.formats["text/plain; charset=utf-8"]>     — full plain text
 *
 * Guards:
 *   - 10s AbortController timeout per fetch
 *   - 50-entry LRU cache, 1h TTL on search + on fetched plain text
 */

const GUTENDEX_BASE = "https://gutendex.com/books/";
const REQUEST_TIMEOUT_MS = 10_000;
const CACHE_MAX = 50;
const CACHE_TTL_MS = 60 * 60 * 1000;

export interface GutendexVolume {
  id: number;
  title: string;
  authors: string[];
  languages: string[];
  /** First plain-text URL we could find in the formats map. May be empty. */
  plainTextUrl: string;
  copyright: boolean | null;
  subjects: string[];
}

interface GutendexAuthor {
  name: string;
  birth_year?: number | null;
  death_year?: number | null;
}

interface GutendexBookRaw {
  id: number;
  title: string;
  authors: GutendexAuthor[];
  languages: string[];
  formats: Record<string, string>;
  copyright: boolean | null;
  subjects: string[];
}

interface CacheEntry<T> {
  value: T;
  storedAt: number;
}

const searchCache = new Map<string, CacheEntry<GutendexVolume[]>>();
const textCache = new Map<string, CacheEntry<string>>();

function readCache<T>(map: Map<string, CacheEntry<T>>, key: string): T | null {
  const hit = map.get(key);
  if (!hit) return null;
  if (Date.now() - hit.storedAt > CACHE_TTL_MS) {
    map.delete(key);
    return null;
  }
  map.delete(key);
  map.set(key, hit);
  return hit.value;
}

function writeCache<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  if (map.size >= CACHE_MAX) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
  map.set(key, { value, storedAt: Date.now() });
}

function pickPlainTextUrl(formats: Record<string, string>): string {
  // Prefer UTF-8, fall back to ASCII or any plain-text variant.
  const keys = Object.keys(formats);
  const utf8 = keys.find((k) => k.startsWith("text/plain") && k.includes("utf-8"));
  if (utf8) return formats[utf8];
  const ascii = keys.find((k) => k.startsWith("text/plain") && k.includes("ascii"));
  if (ascii) return formats[ascii];
  const anyPlain = keys.find((k) => k.startsWith("text/plain"));
  return anyPlain ? formats[anyPlain] : "";
}

function shapeVolume(raw: GutendexBookRaw): GutendexVolume {
  return {
    id: raw.id,
    title: raw.title,
    authors: (raw.authors ?? []).map((a) => a.name),
    languages: raw.languages ?? [],
    plainTextUrl: pickPlainTextUrl(raw.formats ?? {}),
    copyright: raw.copyright ?? null,
    subjects: raw.subjects ?? [],
  };
}

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(t);
  }
}

export async function searchVolumes(
  query: string,
  language: string = "en",
): Promise<GutendexVolume[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const key = `${language}:${trimmed.toLowerCase()}`;
  const cached = readCache(searchCache, key);
  if (cached) return cached;

  const url = `${GUTENDEX_BASE}?search=${encodeURIComponent(trimmed)}&languages=${encodeURIComponent(language)}`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) {
    throw new Error(`Gutendex search ${res.status} for "${trimmed}"`);
  }
  const data = (await res.json()) as { results?: GutendexBookRaw[] };
  const shaped = (data.results ?? []).map(shapeVolume).filter((v) => v.plainTextUrl);
  writeCache(searchCache, key, shaped);
  return shaped;
}

/**
 * Project Gutenberg files contain a license header and footer. We strip them
 * by looking for the canonical "*** START OF" / "*** END OF" markers. If the
 * markers aren't found we fall back to a 5% top trim — better than serving
 * the boilerplate as if it were the novel.
 */
function stripGutenbergBoilerplate(raw: string): string {
  const startMatch = raw.match(/\*\*\*\s*START OF[^*]*\*\*\*/i);
  const endMatch = raw.match(/\*\*\*\s*END OF[^*]*\*\*\*/i);
  let start = 0;
  let end = raw.length;
  if (startMatch && startMatch.index !== undefined) {
    start = startMatch.index + startMatch[0].length;
  } else {
    start = Math.floor(raw.length * 0.05);
  }
  if (endMatch && endMatch.index !== undefined && endMatch.index > start) {
    end = endMatch.index;
  }
  return raw.slice(start, end).trim();
}

export async function getVolumeById(id: number): Promise<GutendexVolume | null> {
  const cacheKey = `id:${id}`;
  const cached = readCache(searchCache, cacheKey);
  if (cached) return cached[0] ?? null;

  const url = `${GUTENDEX_BASE}?ids=${id}`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) {
    throw new Error(`Gutendex id-lookup ${res.status} for volume ${id}`);
  }
  const data = (await res.json()) as { results?: GutendexBookRaw[] };
  const shaped = (data.results ?? []).map(shapeVolume).filter((v) => v.plainTextUrl);
  writeCache(searchCache, cacheKey, shaped);
  return shaped[0] ?? null;
}

export async function fetchPlainText(volume: GutendexVolume, maxChars = 6000): Promise<string> {
  if (!volume.plainTextUrl) {
    throw new Error(`Volume ${volume.id} ("${volume.title}") has no plain-text format`);
  }
  const cacheKey = `${volume.id}:${maxChars}`;
  const cached = readCache(textCache, cacheKey);
  if (cached) return cached;

  const res = await fetchWithTimeout(volume.plainTextUrl);
  if (!res.ok) {
    throw new Error(`Gutenberg text ${res.status} for volume ${volume.id}`);
  }
  const raw = await res.text();
  const stripped = stripGutenbergBoilerplate(raw);
  const truncated = stripped.length > maxChars ? stripped.slice(0, maxChars) : stripped;
  writeCache(textCache, cacheKey, truncated);
  return truncated;
}
