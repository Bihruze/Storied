/**
 * Google Generative Language API (Gemini) chat client.
 *
 * Server-side fallback for the agent backend when KIMI_API_KEY is not set
 * (or when Kimi rejects a call). Same shape as kimi.ts so call-sites can
 * try them in sequence with no other plumbing.
 *
 * Endpoint: POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent
 *
 * Guards:
 *   - 10s AbortController timeout
 *   - 50-entry LRU cache, 1h TTL, keyed by (model, messages, temperature, maxTokens)
 *   - Converts OpenAI-style messages → Gemini contents:
 *       role "system" → systemInstruction
 *       role "user"/"assistant" → contents[].role "user"/"model"
 */
const GEMINI_BASE =
  process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com/v1beta";
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
const REQUEST_TIMEOUT_MS = 10_000;
const CACHE_MAX = 50;
const CACHE_TTL_MS = 60 * 60 * 1000;

export interface GeminiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GeminiChatOptions {
  messages: GeminiMessage[];
  temperature?: number;
  maxTokens?: number;
  required?: boolean;
}

interface CacheEntry {
  value: string;
  storedAt: number;
}

const cache = new Map<string, CacheEntry>();

function cacheKey(opts: GeminiChatOptions): string {
  return JSON.stringify({
    m: GEMINI_MODEL,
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

interface GeminiContent {
  role: "user" | "model";
  parts: Array<{ text: string }>;
}

interface GeminiRequestBody {
  contents: GeminiContent[];
  systemInstruction?: { parts: Array<{ text: string }> };
  generationConfig: {
    temperature: number;
    maxOutputTokens: number;
    /**
     * Gemini 2.5-flash defaults to allocating part of maxOutputTokens to
     * internal "thinking" tokens. For our short, structured replies that
     * routinely truncated mid-JSON, so we set thinkingBudget=0 to give
     * the whole budget to the user-visible output. Older 2.0 models
     * silently ignore this field.
     */
    thinkingConfig?: { thinkingBudget: number };
  };
}

function toGeminiBody(opts: GeminiChatOptions): GeminiRequestBody {
  const systemParts: string[] = [];
  const contents: GeminiContent[] = [];
  for (const m of opts.messages) {
    if (m.role === "system") {
      systemParts.push(m.content);
      continue;
    }
    contents.push({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    });
  }
  const body: GeminiRequestBody = {
    contents,
    generationConfig: {
      temperature: opts.temperature ?? 0.4,
      maxOutputTokens: opts.maxTokens ?? 2048,
      thinkingConfig: { thinkingBudget: 0 },
    },
  };
  if (systemParts.length > 0) {
    body.systemInstruction = { parts: [{ text: systemParts.join("\n\n") }] };
  }
  return body;
}

export async function geminiChat(opts: GeminiChatOptions): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    if (opts.required) throw new Error("GEMINI_API_KEY is not set");
    return null;
  }

  const key = cacheKey(opts);
  const cached = readCache(key);
  if (cached) return cached;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const url = `${GEMINI_BASE}/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(toGeminiBody(opts)),
      signal: controller.signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Gemini error ${res.status}: ${text.slice(0, 200)}`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const content = parts
      .map((p) => p.text ?? "")
      .join("")
      .trim();
    if (!content) return null;
    writeCache(key, content);
    return content;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`Gemini timeout after ${REQUEST_TIMEOUT_MS}ms`);
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function hasGemini(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}
