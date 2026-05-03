/**
 * Storied agent client.
 *
 * Two routes through the same surface:
 *  - "mock"   (default) — runs the heuristic ports in the browser, no network
 *  - "hermes"            — POSTs to /api/agent/[action] which runs the Kimi /
 *                          MiniMax production pipeline server-side, with
 *                          graceful fallback to the same heuristics.
 *
 * The contract is identical, so callers stay backend-agnostic. To enable
 * the production pipeline:
 *
 *    NEXT_PUBLIC_AGENT_MODE=hermes
 *    KIMI_API_KEY=...                 (optional — enables live rewriter)
 *    MINIMAX_API_KEY=...              (optional — enables character TTS)
 *    HERMES_GATEWAY_URL=http://...    (optional — proxy to a real Hermes gateway
 *                                                  instead of running in-process)
 */

import { getBook, getBookChapter } from "@/content/stories/registry";
import { images } from "@/lib/content/fixtures";
import {
  detectTransferErrors,
  type CefrLevel,
} from "@/lib/tutor/transferErrors";
import { renderCharacterCorrection } from "@/lib/tutor/characterCorrections";
import { generateNarrativeReply } from "@/lib/tutor/characterResponses";
import { estimateCefr as localEstimateCefr } from "@/lib/tutor/cefrEstimator";
import type { Paragraph } from "@/components/reading/ChapterContent";
import type { DecisionOption } from "@/components/reading/DecisionPoint";

export type AgentMode = "mock" | "hermes";

export const agentMode: AgentMode =
  (process.env.NEXT_PUBLIC_AGENT_MODE as AgentMode) ?? "mock";

export interface ChapterPayload {
  id: string;
  bookId: string;
  number: number;
  title: string;
  author: string;
  cefrAdaptedTo: string;
  readMinutes: number;
  paragraphs: Paragraph[];
  decision: { question: string; options: DecisionOption[] };
  character: {
    name: string;
    role: string;
    quote: string;
    portraitSrc: string;
  };
  scene: { caption: string; imageSrc: string };
  /** "kimi"/"gemini" when the chapter was freshly rewritten, "curated" when served from local content */
  provenance?: "kimi" | "gemini" | "curated";
}

export interface CefrEstimateRequest {
  l1: string;
  turns: string[];
}

export interface CefrEstimateResponse {
  cefr: CefrLevel;
  confidence: number;
  features?: string[];
  firstChapterRecommendation: string;
  provenance?: "heuristic" | "kimi-confirmed" | "gemini-confirmed";
}

export interface TutorShadowRequest {
  l1: string;
  utterance: string;
  characterId?: string;
  /** Optional second character — when set, the response includes a parallel
   *  in-character reply so the chat shows both reactions (e.g. Watson piping
   *  in after Sherlock). The Hermes gateway runs the two LLM calls in
   *  parallel; the in-process backend does the same with Promise.all. */
  secondaryCharacterId?: string;
  /** Zero-based turn index in the current dialogue, used to vary replies. */
  turnIndex?: number;
}

export interface TutorShadowResponse {
  errors: Array<{
    id: string;
    category: string;
    correct: string;
    confidence: number;
  }>;
  inCharacterCorrection: {
    character: string;
    snippet: string;
    explanation: string;
  } | null;
  /** Narrative-voice continuation from the character — drives multi-turn chat. */
  narrativeReply?: string;
  /** When the request named a secondaryCharacterId, the response includes that
   *  character's parallel reply. */
  secondaryReply?: string;
  secondaryCharacterId?: string;
}

export interface TtsRequest {
  text: string;
  voicePreference?: "male-uk" | "female-uk" | "male-us" | "female-us" | "default";
}

export interface TtsResponse {
  provider: "browser" | "minimax";
  audioDataUrl: string | null;
  durationMs?: number;
}

export interface BackendStatus {
  kimi: boolean;
  /** Set when GEMINI_API_KEY is configured — Gemini is used as a fallback
   *  for Kimi across all four LLM call-sites (rewrite / level-probe /
   *  tutor / generate-chapter). */
  gemini: boolean;
  minimax: boolean;
  /** Kimi rewrites only fire when KIMI_REWRITE_LIVE=1 — distinct signal so
   *  the UI can warn that a Kimi key alone is not enough. */
  kimiRewriteLive: boolean;
  /** Same gate but for Gemini: live chapter rewrites against the curated
   *  source. Either one being "1" is enough to enable live rewrites. */
  geminiRewriteLive: boolean;
  /** Set when HERMES_GATEWAY_URL is configured — the in-process backend
   *  is bypassed for /api/agent/* POSTs (status GET stays local for now). */
  hermesGateway: boolean;
  skillVersion: string;
  skillName: string;
  books: Array<{ id: string; title: string; chapters: number }>;
}

// ---------- Local heuristic paths ----------

async function localGetChapter(
  bookId: string,
  chapterNumber: number,
  cefr: CefrLevel,
): Promise<ChapterPayload> {
  const story = getBook(bookId);
  if (!story) throw new Error(`unknown book: ${bookId}`);
  const chapter = getBookChapter(bookId, chapterNumber);
  if (!chapter) throw new Error(`chapter ${chapterNumber} not found in ${bookId}`);
  const primary =
    story.characters[story.primaryCharacterId] ?? Object.values(story.characters)[0];
  const portraitSrc = primary?.portraitSrc || images.sherlockPortrait;
  const paragraphs = chapter.paragraphsByLevel[cefr] ?? chapter.paragraphsByLevel.B1;
  return {
    id: chapter.meta.id,
    bookId,
    number: chapterNumber,
    title: chapter.meta.title,
    author: chapter.meta.author,
    cefrAdaptedTo: cefr,
    readMinutes: chapter.meta.readMinutes,
    paragraphs,
    decision: chapter.decision,
    character: { ...primary, portraitSrc },
    scene: story.scene,
    provenance: "curated",
  };
}

function localEstimate(req: CefrEstimateRequest): CefrEstimateResponse {
  const r = localEstimateCefr(req.turns);
  return {
    cefr: r.cefr,
    confidence: r.confidence,
    features: r.features,
    firstChapterRecommendation: r.firstChapterRecommendation,
    provenance: "heuristic",
  };
}

function localTutorShadow(req: TutorShadowRequest): TutorShadowResponse {
  const errors = detectTransferErrors(req.utterance, req.l1);
  const top = errors[0] ?? null;
  const characterId = req.characterId ?? "sherlock-holmes";
  const correction = top ? renderCharacterCorrection(characterId, top) : null;
  const narrativeReply = generateNarrativeReply(characterId, req.turnIndex ?? 0);
  return {
    errors: errors.map((e) => ({
      id: e.id,
      category: e.category,
      correct: e.correct,
      confidence: e.confidence,
    })),
    inCharacterCorrection: correction,
    narrativeReply,
  };
}

// ---------- Network path ----------

async function postAgent<T>(action: string, body: unknown): Promise<T> {
  const res = await fetch(`/api/agent/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`agent action ${action} failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

// ---------- Public surface ----------

/**
 * Async chapter fetcher — `agentMode === "hermes"` proxies through
 * `/api/agent/chapter`, which optionally calls Kimi for adaptive rewriting.
 * In `mock` mode it reads the curated registry directly.
 *
 * NOTE: the in-browser `ChapterReader` currently reads the registry
 * synchronously (no Suspense boundary). This export is the swap-in point
 * for a future async migration — wiring it through requires lifting the
 * fetch into a server component or a `use()` boundary at the route level.
 * Until that happens, swapping `NEXT_PUBLIC_AGENT_MODE` to `hermes` flips
 * the tutor/level-probe/TTS pipelines but the chapter text on the reading
 * screen stays curated.
 */
export async function getChapter(
  bookId: string,
  chapterNumber: number,
  cefr: CefrLevel,
): Promise<ChapterPayload> {
  if (agentMode === "hermes") {
    try {
      return await postAgent<ChapterPayload>("chapter", { bookId, chapterNumber, cefr });
    } catch (err) {
      console.warn("[agent.getChapter] backend failed, falling back to local:", err);
    }
  }
  return localGetChapter(bookId, chapterNumber, cefr);
}

export async function estimateCefr(req: CefrEstimateRequest): Promise<CefrEstimateResponse> {
  if (agentMode === "hermes") {
    try {
      return await postAgent<CefrEstimateResponse>("level-probe", req);
    } catch (err) {
      console.warn("[agent.estimateCefr] backend failed, falling back to local:", err);
    }
  }
  return localEstimate(req);
}

export async function tutorShadow(req: TutorShadowRequest): Promise<TutorShadowResponse> {
  if (agentMode === "hermes") {
    try {
      return await postAgent<TutorShadowResponse>("tutor-shadow", req);
    } catch (err) {
      console.warn("[agent.tutorShadow] backend failed, falling back to local:", err);
    }
  }
  return localTutorShadow(req);
}

export async function renderTts(req: TtsRequest): Promise<TtsResponse> {
  if (agentMode === "hermes") {
    try {
      return await postAgent<TtsResponse>("tts", req);
    } catch (err) {
      console.warn("[agent.renderTts] backend failed, browser fallback:", err);
    }
  }
  return { provider: "browser", audioDataUrl: null };
}

export interface GenerateChapterRequest {
  bookId: string;
  basedOnChapter: number;
  cefr: CefrLevel;
  userL1?: string;
}

export interface GenerateChapterResponse {
  title: string;
  paragraphs: Paragraph[];
  provenance: "kimi" | "gemini" | "mock";
}

export async function generateChapter(req: GenerateChapterRequest): Promise<GenerateChapterResponse> {
  // Always goes through the server — generation needs API keys / heavier
  // compute that don't belong in the browser. If the gateway / handler is
  // unreachable (5xx), surface a graceful local-mock placeholder instead
  // of throwing into the GenerateChapterButton's UI.
  try {
    return await postAgent<GenerateChapterResponse>("generate-chapter", req);
  } catch (err) {
    console.warn("[agent.generateChapter] backend failed, returning local mock:", err);
    const placeholder: Paragraph[] = [
      {
        segments: [
          {
            type: "text",
            text:
              "The next chapter could not be generated right now — the agent backend is unavailable. " +
              "Pick up the existing curated chapters in the meantime; the generator will be back when the gateway returns.",
          },
        ],
      },
    ];
    return {
      title: `Chapter ${req.basedOnChapter + 1} — coming soon`,
      paragraphs: placeholder,
      provenance: "mock",
    };
  }
}

// ---------- Public-domain import (Project Gutenberg + LLM rewrite) ----------

export interface ImportBookRequest {
  /** Free-text query — used when gutenbergId is not provided. */
  query?: string;
  /** Specific Gutenberg volume id (from a prior searchVolumes call). When
   *  provided, the agent skips search and imports this exact volume. */
  gutenbergId?: number;
  cefr: CefrLevel;
  userL1?: string;
}

export interface ImportedVolumeSummary {
  gutenbergId: number;
  title: string;
  authors: string[];
  languages: string[];
}

export interface ImportedChapterDraft {
  title: string;
  paragraphs: Paragraph[];
  cefr: string;
  provenance: "kimi" | "gemini" | "raw";
}

export interface ImportBookResponse {
  volume: ImportedVolumeSummary;
  chapter: ImportedChapterDraft;
  alternatives: ImportedVolumeSummary[];
}

export async function importBook(req: ImportBookRequest): Promise<ImportBookResponse> {
  // Always server-routed — Gutendex fetch + LLM rewrite belong on the server,
  // and the gateway proxy path needs the request to traverse /api/agent/*.
  return await postAgent<ImportBookResponse>("import-book", req);
}

export interface SearchVolumesResponse {
  volumes: ImportedVolumeSummary[];
}

export async function searchVolumes(query: string): Promise<SearchVolumesResponse> {
  // Search-only path — fast (no LLM call), used by AddBookButton's
  // pick-from-list step before the user commits to a specific volume.
  return await postAgent<SearchVolumesResponse>("search-volumes", { query });
}

// ---------- Daily plan ----------

export interface DailyPlanRequest {
  cefr: CefrLevel;
  l1: string;
  weakSpots?: string[];
  streak?: number;
  recentBooks?: string[];
}

export interface DailyPlanItem {
  id: string;
  title: string;
  body: string;
  order: number;
}

export interface DailyPlanResponse {
  generatedAt: number;
  provenance: "kimi" | "gemini" | "fallback";
  items: DailyPlanItem[];
}

export async function dailyPlan(req: DailyPlanRequest): Promise<DailyPlanResponse> {
  return await postAgent<DailyPlanResponse>("daily-plan", req);
}

// ---------- Chapter summary ----------

export interface SummarizeChapterRequest {
  chapterText: string;
  cefr: CefrLevel;
  l1?: string;
}

export interface SummarizeChapterResponse {
  generatedAt: number;
  provenance: "kimi" | "gemini" | "fallback";
  summary: string;
}

export async function summarizeChapter(
  req: SummarizeChapterRequest,
): Promise<SummarizeChapterResponse> {
  return await postAgent<SummarizeChapterResponse>("summarize-chapter", req);
}

// ---------- Smart book recommendation ----------

export interface RecommendBookRequest {
  cefr: CefrLevel;
  l1: string;
  weakSpots?: string[];
  savedWords?: string[];
  recentBooks?: string[];
  libraryBookIds: string[];
}

export interface RecommendBookResponse {
  bookId: string;
  reason: string;
  provenance: "kimi" | "gemini" | "fallback";
  generatedAt: number;
}

export async function recommendBook(
  req: RecommendBookRequest,
): Promise<RecommendBookResponse> {
  return await postAgent<RecommendBookResponse>("recommend-book", req);
}

export async function getBackendStatus(): Promise<BackendStatus | null> {
  try {
    const res = await fetch("/api/agent/status");
    if (!res.ok) return null;
    return (await res.json()) as BackendStatus;
  } catch {
    return null;
  }
}
