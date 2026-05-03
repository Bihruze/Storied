/**
 * Kimi K2.6 (Moonshot) chat completion client.
 *
 * Used server-side by the agent API routes when KIMI_API_KEY is present.
 * Falls back to a "no-key" sentinel so callers can degrade gracefully.
 *
 * Kimi exposes an OpenAI-compatible endpoint at https://api.moonshot.cn/v1
 * (or https://api.moonshot.ai/v1 for international tenants).
 *
 * Guards:
 *   - 10s AbortController timeout — a wedged Moonshot call can no longer
 *     freeze the Next.js worker.
 *   - In-memory LRU cache keyed by (model, messages, temperature, maxTokens)
 *     — repeat reads of the same chapter at the same level don't re-pay
 *     full prompt cost. ~50 entry cap, 1h TTL.
 */

const KIMI_BASE = process.env.KIMI_BASE_URL ?? "https://api.moonshot.ai/v1";
const KIMI_MODEL = process.env.KIMI_MODEL ?? "moonshot-v1-32k";
const REQUEST_TIMEOUT_MS = 10_000;
const CACHE_MAX = 50;
const CACHE_TTL_MS = 60 * 60 * 1000;

export interface KimiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface KimiChatOptions {
  messages: KimiMessage[];
  temperature?: number;
  maxTokens?: number;
  /** Returns immediately with `null` when no API key is configured */
  required?: boolean;
}

interface CacheEntry {
  value: string;
  storedAt: number;
}

const cache = new Map<string, CacheEntry>();

function cacheKey(opts: KimiChatOptions): string {
  return JSON.stringify({
    m: KIMI_MODEL,
    t: opts.temperature ?? 0.4,
    n: opts.maxTokens ?? 2048,
    msg: opts.messages,
  });
}

function readCache(key: string): string | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.storedAt > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  // LRU bump.
  cache.delete(key);
  cache.set(key, hit);
  return hit.value;
}

function writeCache(key: string, value: string): void {
  if (cache.size >= CACHE_MAX) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, { value, storedAt: Date.now() });
}

export async function kimiChat(opts: KimiChatOptions): Promise<string | null> {
  const apiKey = process.env.KIMI_API_KEY;
  if (!apiKey) {
    if (opts.required) throw new Error("KIMI_API_KEY is not set");
    return null;
  }

  const key = cacheKey(opts);
  const cached = readCache(key);
  if (cached) return cached;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${KIMI_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: KIMI_MODEL,
        messages: opts.messages,
        temperature: opts.temperature ?? 0.4,
        max_tokens: opts.maxTokens ?? 2048,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Kimi error ${res.status}: ${text.slice(0, 200)}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content?.trim() ?? null;
    if (content) writeCache(key, content);
    return content;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`Kimi timeout after ${REQUEST_TIMEOUT_MS}ms`);
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function hasKimi(): boolean {
  return Boolean(process.env.KIMI_API_KEY);
}
