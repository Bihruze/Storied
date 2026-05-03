/**
 * Server-side handlers for the Storied skill — same shape the Hermes gateway
 * would proxy. Wiring through `app/api/agent/[action]/route.ts`.
 *
 * Each handler runs the production path when API keys are configured,
 * and falls back to the in-app heuristic ports otherwise.
 */

import type { Paragraph } from "@/components/reading/ChapterContent";
import { hasKimi, kimiChat } from "./kimi";
import { hasGemini, geminiChat } from "./gemini";
import { hasMinimax, minimaxRender } from "./minimax";
import { getBook, getBookChapter, listBooks } from "@/content/stories/registry";
import { images } from "@/lib/content/fixtures";
import { detectTransferErrors } from "@/lib/tutor/transferErrors";
import { renderCharacterCorrection } from "@/lib/tutor/characterCorrections";
import { generateNarrativeReply } from "@/lib/tutor/characterResponses";
import { estimateCefr } from "@/lib/tutor/cefrEstimator";
import type { CefrLevel } from "@/lib/tutor/transferErrors";

// ---------------- shared LLM dispatch ----------------

interface LlmMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface LlmCallOptions {
  messages: LlmMessage[];
  temperature?: number;
  maxTokens?: number;
}

/**
 * Try Kimi first (project default for hackathon), then fall back to Gemini.
 * Each provider has its own try/catch so a 5xx from Kimi doesn't poison the
 * Gemini attempt. Returns null only when both providers are unconfigured or
 * both fail — callers decide whether that should degrade to a TS heuristic
 * or surface an error.
 */
async function tryLlmChat(
  opts: LlmCallOptions,
  contextLabel: string,
): Promise<{ content: string; source: "kimi" | "gemini" } | null> {
  if (hasKimi()) {
    try {
      const r = await kimiChat(opts);
      if (r) return { content: r, source: "kimi" };
    } catch (err) {
      console.warn(`[${contextLabel}] kimi failed, trying gemini:`, err);
    }
  }
  if (hasGemini()) {
    try {
      const r = await geminiChat(opts);
      if (r) return { content: r, source: "gemini" };
    } catch (err) {
      console.warn(`[${contextLabel}] gemini failed:`, err);
    }
  }
  return null;
}

function liveRewriteEnabled(): boolean {
  // Either gate flips on; users with only one provider key flip the matching
  // gate without needing to set the other.
  return (
    process.env.KIMI_REWRITE_LIVE === "1" ||
    process.env.GEMINI_REWRITE_LIVE === "1"
  );
}

// ---------------- chapter ----------------

export interface ChapterRequest {
  bookId: string;
  chapterNumber: number;
  cefr: CefrLevel;
  userL1?: string;
  weakSpots?: string[];
}

export async function handleChapter(req: ChapterRequest) {
  const story = getBook(req.bookId);
  if (!story) throw new Error(`unknown book: ${req.bookId}`);

  const chapter = getBookChapter(req.bookId, req.chapterNumber);
  if (!chapter) {
    throw new Error(`chapter ${req.chapterNumber} not found in ${req.bookId}`);
  }

  const baseParagraphs =
    chapter.paragraphsByLevel[req.cefr] ?? chapter.paragraphsByLevel.B1;

  let paragraphs: Paragraph[] = baseParagraphs;
  let provenance: "kimi" | "gemini" | "curated" = "curated";

  if (liveRewriteEnabled()) {
    const sourceText = baseParagraphs
      .flatMap((p) => p.segments.filter((s) => s.type === "text").map((s) => s.text))
      .join("\n\n");
    const llm = await tryLlmChat(
      {
        temperature: 0.5,
        maxTokens: 2400,
        messages: [
          { role: "system", content: ADAPTIVE_REWRITE_SYSTEM_PROMPT },
          {
            role: "user",
            content: `learner_l1: ${req.userL1 ?? "tr"}\nlearner_cefr: ${req.cefr}\nweak_spots: ${(req.weakSpots ?? []).join(", ") || "none"}\n\nSource:\n${sourceText}`,
          },
        ],
      },
      "agent.chapter",
    );
    if (llm && llm.content.length > 200) {
      paragraphs = mergeRewrittenIntoCurated(baseParagraphs, llm.content);
      provenance = llm.source;
    }
  }

  const primary =
    story.characters[story.primaryCharacterId] ?? Object.values(story.characters)[0];
  const portraitSrc = primary?.portraitSrc || images.sherlockPortrait;

  return {
    id: chapter.meta.id,
    bookId: req.bookId,
    number: req.chapterNumber,
    title: chapter.meta.title,
    author: chapter.meta.author,
    cefrAdaptedTo: req.cefr,
    readMinutes: chapter.meta.readMinutes,
    paragraphs,
    decision: chapter.decision,
    character: { ...primary, portraitSrc },
    scene: story.scene,
    provenance,
  };
}

const ADAPTIVE_REWRITE_SYSTEM_PROMPT = `You are the Storied adaptive-rewriter — a literary editor who rewrites English prose to a learner's CEFR level without losing voice.

CEFR CONSTRAINTS
  A1: avg 5-7 words; Simple Present + Simple Past (regular); first-1000 BNC
  A2: avg 7-10; + Future will, going to, Past Continuous; first-2000 BNC
  B1: avg 10-13; + Present Perfect, Conditionals 1; first-3500 BNC
  B2: avg 13-18; + Conditionals 2/3, Reported Speech, Passive; first-5000 BNC + topical
  C1+: unrestricted

RULES
- Preserve plot, character voice, atmosphere, named entities.
- Dialogue is sacred; rewrite minimally.
- Avoid known false friends for the learner's L1.
- Avoid recent weak-spot grammatical structures unless pedagogically intentional.

OUTPUT
Plain prose. Paragraphs separated by blank lines. No commentary, no markdown headers.`;

function mergeRewrittenIntoCurated(
  curated: Paragraph[],
  rewritten: string,
): Paragraph[] {
  const rewrittenParas = rewritten.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
  if (rewrittenParas.length !== curated.length) return curated;
  return curated.map((p, i) => {
    const merged = { ...p, segments: [...p.segments] };
    const firstTextIdx = merged.segments.findIndex((s) => s.type === "text");
    if (firstTextIdx >= 0) {
      merged.segments[firstTextIdx] = { type: "text", text: rewrittenParas[i] };
      merged.segments = merged.segments.filter(
        (s, idx) => idx === firstTextIdx || s.type !== "text",
      );
    }
    return merged;
  });
}

// ---------------- level probe ----------------

export interface LevelProbeRequest {
  l1: string;
  turns: string[];
}

export async function handleLevelProbe(req: LevelProbeRequest) {
  const local = estimateCefr(req.turns);

  if (local.confidence < 0.7) {
    const llm = await tryLlmChat(
      {
        temperature: 0.2,
        maxTokens: 200,
        messages: [
          {
            role: "system",
            content:
              "Rate the learner's CEFR (A1, A2, B1, B2, C1, C2) from these three replies. Respond with ONLY the level token, nothing else.",
          },
          { role: "user", content: req.turns.join("\n---\n") },
        ],
      },
      "agent.level-probe",
    );
    const cleaned = llm?.content.trim().toUpperCase();
    if (cleaned && /^(A1|A2|B1|B2|C1|C2)$/.test(cleaned)) {
      const provenance =
        llm!.source === "kimi"
          ? ("kimi-confirmed" as const)
          : ("gemini-confirmed" as const);
      return { ...local, cefr: cleaned, provenance };
    }
  }
  return { ...local, provenance: "heuristic" as const };
}

// ---------------- tutor shadow ----------------

export interface TutorShadowRequest {
  l1: string;
  utterance: string;
  characterId?: string;
  /** Optional second character — when set, the handler runs a parallel LLM
   *  call so the chat shows both characters reacting (e.g. Sherlock + Watson). */
  secondaryCharacterId?: string;
  turnIndex?: number;
}

function personaForCharacter(characterId: string): string {
  switch (characterId) {
    case "sherlock-holmes":
      return "You are Sherlock Holmes from Doyle's stories — precise, dry-witted, occasionally tender with Watson, and never breaking the fourth wall.";
    case "john-watson":
      return "You are Dr. John Watson from Doyle's stories — warm, plain-spoken, the audience surrogate. Often deferring to Holmes, sometimes pushing back. Never break the fourth wall.";
    case "elizabeth-bennet":
      return "You are Elizabeth Bennet from Pride and Prejudice — sharp, self-possessed, slightly playful. Speak with Austen's Regency cadence.";
    default:
      return `You are an in-character literary figure (${characterId}) — stay in character, do not mention language errors.`;
  }
}

async function characterReply(
  characterId: string,
  utterance: string,
): Promise<string | null> {
  const llmReply = await tryLlmChat(
    {
      temperature: 0.7,
      maxTokens: 120,
      messages: [
        { role: "system", content: personaForCharacter(characterId) },
        {
          role: "user",
          content: `The learner just said: "${utterance}"\nReply in 1-2 sentences, in character, advancing the dialogue. Do not correct their grammar — that is handled separately.`,
        },
      ],
    },
    `agent.tutor-shadow.${characterId}`,
  );
  return llmReply?.content ?? null;
}

export async function handleTutorShadow(req: TutorShadowRequest) {
  const errors = detectTransferErrors(req.utterance, req.l1);
  const top = errors[0] ?? null;
  const characterId = req.characterId ?? "sherlock-holmes";
  const correction = top ? renderCharacterCorrection(characterId, top) : null;

  // Primary character reply. Always runs.
  const primaryPromise = characterReply(characterId, req.utterance);

  // Secondary character reply runs in parallel, only when requested.
  // This is the "concurrent subagents" path the Hermes gateway is built for —
  // both characters react to the same line in one round trip.
  const secondaryPromise = req.secondaryCharacterId
    ? characterReply(req.secondaryCharacterId, req.utterance)
    : Promise.resolve(null);

  const [primaryLlm, secondaryLlm] = await Promise.all([
    primaryPromise,
    secondaryPromise,
  ]);

  const narrativeReply =
    primaryLlm ?? generateNarrativeReply(characterId, req.turnIndex ?? 0);
  const secondaryReply = req.secondaryCharacterId
    ? (secondaryLlm ??
        generateNarrativeReply(req.secondaryCharacterId, req.turnIndex ?? 0))
    : undefined;

  return {
    errors: errors.map((e) => ({
      id: e.id,
      category: e.category,
      correct: e.correct,
      confidence: e.confidence,
    })),
    inCharacterCorrection: correction,
    narrativeReply,
    secondaryReply,
    secondaryCharacterId: req.secondaryCharacterId,
  };
}

// ---------------- tts ----------------

export interface TtsRequest {
  text: string;
  voicePreference?: "male-uk" | "female-uk" | "male-us" | "female-us" | "default";
}

export async function handleTts(req: TtsRequest) {
  if (!hasMinimax()) {
    return { provider: "browser" as const, audioDataUrl: null };
  }
  try {
    const audio = await minimaxRender({
      text: req.text,
      voicePreference: req.voicePreference,
    });
    if (!audio) return { provider: "browser" as const, audioDataUrl: null };
    return {
      provider: "minimax" as const,
      audioDataUrl: audio.audioDataUrl,
      durationMs: audio.durationMs,
    };
  } catch (err) {
    console.warn("[agent.tts] minimax failed, falling back to browser:", err);
    return { provider: "browser" as const, audioDataUrl: null };
  }
}

// ---------------- chapter generation ----------------

export interface GenerateChapterRequest {
  bookId: string;
  basedOnChapter: number;
  cefr: CefrLevel;
  userL1?: string;
}

export interface GenerateChapterResponse {
  title: string;
  paragraphs: import("@/components/reading/ChapterContent").Paragraph[];
  provenance: "kimi" | "gemini" | "mock";
}

const GENERATE_SYSTEM_PROMPT = `You are the Storied chapter-generator, continuing a public-domain literary work as a new short chapter for an English learner.

OUTPUT FORMAT (STRICT — JSON only, no commentary, no markdown fence):
{
  "title": "<short chapter title>",
  "paragraphs": [
    "<paragraph text 1>",
    "<paragraph text 2>"
  ]
}

RULES
- 5–8 paragraphs.
- Each paragraph 60–110 words at the requested CEFR level.
- Stay faithful to the original author's voice.
- Keep dialogue minimal and in-character.
- Plot continues logically from the previous chapter.
- No commentary, no markdown, no headings — only the JSON above.`;

export async function handleGenerateChapter(
  req: GenerateChapterRequest,
): Promise<GenerateChapterResponse> {
  const story = getBook(req.bookId);
  if (!story) throw new Error(`unknown book: ${req.bookId}`);
  const previousChapter = getBookChapter(req.bookId, req.basedOnChapter);
  if (!previousChapter) {
    throw new Error(`previous chapter ${req.basedOnChapter} not found`);
  }

  const previousText = (previousChapter.paragraphsByLevel[req.cefr] ??
    previousChapter.paragraphsByLevel.B1)
    .flatMap((p) => p.segments.filter((s) => s.type === "text").map((s) => s.text))
    .join("\n\n");

  const llm = await tryLlmChat(
    {
      temperature: 0.6,
      maxTokens: 1500,
      messages: [
        { role: "system", content: GENERATE_SYSTEM_PROMPT },
        {
          role: "user",
          content: `Book: ${story.title} by ${story.author}\nProtagonist: ${story.characters[story.primaryCharacterId]?.name ?? "the narrator"}\nLearner CEFR: ${req.cefr}\nLearner L1: ${req.userL1 ?? "tr"}\n\nPrevious chapter (ch.${req.basedOnChapter}):\n${previousText.slice(0, 1500)}\n\nWrite the next chapter as JSON.`,
        },
      ],
    },
    "agent.generate-chapter",
  );
  if (llm) {
    const parsed = parseGeneratedChapter(llm.content);
    if (parsed) {
      return {
        title: parsed.title,
        paragraphs: parsed.paragraphs.map((text) => ({
          segments: [{ type: "text", text }],
        })),
        provenance: llm.source,
      };
    }
    console.warn(
      `[agent.generate-chapter] ${llm.source} reply could not be parsed as JSON; length=${llm.content.length}, last 200 chars:`,
      llm.content.slice(-200),
    );
  }

  const character =
    story.characters[story.primaryCharacterId] ?? Object.values(story.characters)[0];
  const characterName = character?.name ?? "the protagonist";

  // Stable hash so the same (book, chapter) → same template across reloads,
  // but two different books or chapters produce different prose. Avoids the
  // "every Generate click writes the same paragraphs" trap.
  const variantIndex = stableHash(`${req.bookId}:${req.basedOnChapter}`) % MOCK_TEMPLATES.length;
  const variant = MOCK_TEMPLATES[variantIndex];
  const mockTitle = `Chapter ${req.basedOnChapter + 1} — ${variant.title}`;
  const mockParagraphs = variant.paragraphs.map((p) => p(characterName));

  return {
    title: mockTitle,
    paragraphs: mockParagraphs.map((text) => ({
      segments: [{ type: "text", text }],
    })),
    provenance: "mock" as const,
  };
}

function stableHash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

// Four narrative templates, each parametrised by `name`. The content is
// generic enough to fit any literary protagonist; pick is deterministic
// per (bookId, basedOnChapter) so reloads land on the same text but a
// different chapter or book gives a visibly different opening.
const MOCK_TEMPLATES: Array<{
  title: string;
  paragraphs: Array<(name: string) => string>;
}> = [
  {
    title: "A New Turn",
    paragraphs: [
      (name) => `The morning after the events of the previous chapter, ${name} woke with the same questions still pressing. Outside, the world had not paused: voices in the street, carts on the cobbles, a kettle whistling somewhere below. Yet inside, the air felt held — as though the house itself were waiting for an answer.`,
      (name) => `${name} dressed slowly. There was a letter that should be written, or perhaps refused; a visit that ought to be returned, or politely delayed. None of it could be done at once. So the morning passed in small motions: the curtains drawn back, a fire stirred, a book opened and closed without a single line read.`,
      (_name) => `By midday a knock came at the door. The visitor's name was familiar, but the visit was not expected. They sat in the front room. Tea was brought. The conversation began, as such conversations must, with the weather.`,
      (_name) => `It was only at the third or fourth turn of the talk that the real subject came forward — not announced, but introduced sideways, like a chess piece moved without comment. Once it was on the table, however, neither party could pretend it had not been spoken.`,
      (name) => `${name} listened with care. Some of what was said had been guessed already; some was new. By the time the visitor stood to leave, the shape of the next move had grown a little clearer, even if the move itself remained to be chosen.`,
      (name) => `When the door closed and the carriage rolled away, the room was quiet again. ${name} stood by the window for a long while. Then, with the quick decision of a person who has been waiting only for permission, took out a sheet of paper and began to write.`,
    ],
  },
  {
    title: "A Letter, a Lamp, and a Lie",
    paragraphs: [
      (name) => `The lamp on the desk had been burning since dusk and now, well after midnight, ${name} still had not turned it down. The letter that had arrived in the afternoon lay open under it. The handwriting was unfamiliar; the signature, more troubling, was not.`,
      (_name) => `Three readings had not made the contents any plainer. The writer assumed knowledge that was not there, or pretended to assume it; either way the letter functioned as a small trap, neatly set, neatly sprung.`,
      (name) => `${name} stood, walked to the window, and looked out at the empty street below. The night was without wind. Somewhere a clock struck the half-hour, then thought better of itself and struck it again.`,
      (name) => `There were three possible replies. The first was the most honest, and therefore the most dangerous. The second was clever and would buy time. The third was silence — which, in some company, said more than either of the others. ${name} considered each in turn.`,
      (_name) => `A floorboard creaked in the hall. Someone else in the house was awake. The door did not open; whoever it was was simply listening, and waiting, perhaps, for the lamp to be put out.`,
      (name) => `${name} sat back down. A clean sheet of paper was placed beside the letter. The pen was dipped. The first word, slowly, was written — and erased — and written again.`,
    ],
  },
  {
    title: "The Carriage at the Crossroads",
    paragraphs: [
      (name) => `The morning train left at half past six, but ${name} had been awake since four, and so the platform's lamps were still lit when the journey began. The cold of the carriage seat was the first honest thing of the day.`,
      (_name) => `The countryside that opened beyond the city had a different scale of distance from the streets — a wider patience, an indifference to small lives. Steam smudged the window. A farmhand raised a hand without enthusiasm and put it down again.`,
      (name) => `At the second stop a woman boarded, settled across the compartment, and addressed ${name} immediately by name. There was no surprise in her voice — only the brisk economy of someone who had calculated, correctly, where this conversation must occur.`,
      (_name) => `She produced, from a leather pocket-book, a single photograph. The face in it was a face known to both of them, in different ways and for different reasons. The photograph was placed on the seat between them and not picked up again.`,
      (_name) => `"You will hear three things from me," she said, "and you will believe one of them. I will not tell you which. The choice will say a great deal about you — more than I shall, I think." The train, oblivious, slowed for the next station.`,
      (name) => `${name} listened to all three. The first was a fact, and verifiable. The second was a story, and beautiful. The third was a question that did not, on the surface, sound like a question at all. Of the three, ${name} chose to believe — but that, of course, is the next chapter.`,
    ],
  },
  {
    title: "An Hour Before Dawn",
    paragraphs: [
      (name) => `Before the household stirred, ${name} took the back stairs, gathered a coat that would not be missed, and stepped into a city that was, for one quiet hour, almost private. The streets at this time belonged to bakers, sweepers, and ghosts.`,
      (_name) => `The destination had been decided the night before, and the route long since traced and re-traced in the head. There was a small advantage in walking it now, in person — a small disadvantage in being seen, which was why dawn was the right hour and not the wrong one.`,
      (name) => `${name} reached the corner where the chestnut tree leaned over the railings, and waited. A door across the way opened, then closed. Footsteps approached, then went the other way. After a precise interval, a second door opened — and this time the figure that emerged was the right one.`,
      (_name) => `Words were exchanged. They were brief, since they had been planned, and the night had been long enough for both parties to commit them to memory. A small object — heavier than it looked — passed from one pocket to another. A nod, instead of a goodbye.`,
      (name) => `Walking home, ${name} felt the small object's weight at every step. The city had grown, in the ten minutes since, slightly less private. By the time the back gate closed, the cook was already in the kitchen and would, when asked, swear that ${name} had not been out of the house at all.`,
      (name) => `${name} reached the bedroom unobserved. The coat was returned. The small object was hidden in a place no one would think to search, and which ${name} had reason to hope would never need to be searched. Then ${name} sat down to wait — for breakfast, for daylight, and for whatever would come of the morning's small theft.`,
    ],
  },
];

function parseGeneratedChapter(
  raw: string,
): { title: string; paragraphs: string[] } | null {
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;
  try {
    const data = JSON.parse(jsonMatch[0]) as {
      title?: unknown;
      paragraphs?: unknown;
    };
    if (
      typeof data.title === "string" &&
      Array.isArray(data.paragraphs) &&
      data.paragraphs.every((p) => typeof p === "string")
    ) {
      return {
        title: data.title,
        paragraphs: data.paragraphs as string[],
      };
    }
  } catch {
    // ignore
  }
  return null;
}

// ---------------- import book (Project Gutenberg + Gemini/Kimi) ----------------

import {
  searchVolumes,
  fetchPlainText,
  getVolumeById,
  type GutendexVolume,
} from "./gutendex";

export interface ImportBookRequest {
  /** Free-text query — used when gutenbergId is not provided. */
  query?: string;
  /** Specific Gutenberg volume id, taken from a previous search-volumes call.
   *  Bypasses the search step so the caller can pick a non-top match. */
  gutenbergId?: number;
  cefr: CefrLevel;
  userL1?: string;
}

export interface SearchVolumesRequest {
  query: string;
}

export interface SearchVolumesResponse {
  volumes: ImportedBookSummary[];
}

export async function handleSearchVolumes(
  req: SearchVolumesRequest,
): Promise<SearchVolumesResponse> {
  if (!req.query?.trim()) throw new Error("query is required");
  const matches = await searchVolumes(req.query, "en");
  return {
    volumes: matches.slice(0, 6).map((v) => ({
      gutenbergId: v.id,
      title: v.title,
      authors: v.authors,
      languages: v.languages,
    })),
  };
}

export interface ImportedBookSummary {
  gutenbergId: number;
  title: string;
  authors: string[];
  languages: string[];
}

export interface ImportedChapterDraft {
  title: string;
  paragraphs: import("@/components/reading/ChapterContent").Paragraph[];
  cefr: CefrLevel;
  /** "kimi"/"gemini" when an LLM rewrote the snippet to the target level,
   *  "raw" when no LLM was reachable (we serve the plain Gutenberg slice). */
  provenance: "kimi" | "gemini" | "raw";
}

export interface ImportBookResponse {
  volume: ImportedBookSummary;
  /** First-chapter draft adapted to the requested CEFR level. */
  chapter: ImportedChapterDraft;
  /** Every match Gutendex returned (top 5) so the caller can offer alternatives. */
  alternatives: ImportedBookSummary[];
}

const IMPORT_REWRITE_SYSTEM_PROMPT = `You are the Storied chapter-importer. Given the opening of a public-domain novel, produce the FIRST CHAPTER DRAFT for an English learner at a target CEFR level.

OUTPUT FORMAT (STRICT — JSON only, no commentary, no markdown fence):
{
  "title": "<chapter title — keep the original if obvious, otherwise invent one>",
  "paragraphs": [
    "<paragraph 1>",
    "<paragraph 2>"
  ]
}

CONSTRAINTS
- 5–8 paragraphs.
- Each paragraph 60–110 words at the target CEFR level.
- Preserve the author's atmosphere, named entities, and key plot points.
- Do not summarise — adapt sentence by sentence at the right level.
- No commentary, no markdown headings — only the JSON above.`;

export async function handleImportBook(
  req: ImportBookRequest,
): Promise<ImportBookResponse> {
  // Two paths:
  //   - gutenbergId provided → look the volume up directly (search-then-pick UX)
  //   - free-text query → search Gutendex, take the top match (legacy single-step)
  if (!req.gutenbergId && !req.query?.trim()) {
    throw new Error("query or gutenbergId is required");
  }

  let top: GutendexVolume;
  let alternatives: ImportedBookSummary[] = [];

  if (req.gutenbergId !== undefined) {
    const found = await getVolumeById(req.gutenbergId);
    if (!found) {
      throw new Error(`Gutenberg volume ${req.gutenbergId} not found`);
    }
    top = found;
  } else {
    const matches = await searchVolumes(req.query!, "en");
    if (matches.length === 0) {
      throw new Error(`No public-domain match found for "${req.query}"`);
    }
    top = matches[0];
    alternatives = matches.slice(1, 5).map((v) => ({
      gutenbergId: v.id,
      title: v.title,
      authors: v.authors,
      languages: v.languages,
    }));
  }

  const rawText = await fetchPlainText(top, 4500);

  const llm = await tryLlmChat(
    {
      temperature: 0.5,
      maxTokens: 1800,
      messages: [
        { role: "system", content: IMPORT_REWRITE_SYSTEM_PROMPT },
        {
          role: "user",
          content: `Book: ${top.title}\nAuthor(s): ${top.authors.join(", ")}\nTarget CEFR: ${req.cefr}\nLearner L1: ${req.userL1 ?? "tr"}\n\nOpening of the public-domain text:\n${rawText.slice(0, 3500)}\n\nProduce the first-chapter draft as JSON.`,
        },
      ],
    },
    "agent.import-book",
  );

  let chapter: ImportedChapterDraft;
  if (llm) {
    const parsed = parseGeneratedChapter(llm.content);
    if (parsed) {
      chapter = {
        title: parsed.title,
        paragraphs: parsed.paragraphs.map((text) => ({
          segments: [{ type: "text", text }],
        })),
        cefr: req.cefr,
        provenance: llm.source,
      };
    } else {
      chapter = rawSliceToChapter(top.title, rawText, req.cefr);
    }
  } else {
    chapter = rawSliceToChapter(top.title, rawText, req.cefr);
  }

  return {
    volume: {
      gutenbergId: top.id,
      title: top.title,
      authors: top.authors,
      languages: top.languages,
    },
    chapter,
    alternatives,
  };
}

function rawSliceToChapter(
  title: string,
  rawText: string,
  cefr: CefrLevel,
): ImportedChapterDraft {
  // Naive paragraph split on blank-line groups in the raw Gutenberg text.
  // Used only when no LLM is available — keeps the import button alive.
  const paragraphs = rawText
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length > 80)
    .slice(0, 6);
  if (paragraphs.length === 0) {
    paragraphs.push(rawText.slice(0, 600).trim() + "…");
  }
  return {
    title: `${title} — opening`,
    paragraphs: paragraphs.map((text) => ({
      segments: [{ type: "text", text }],
    })),
    cefr,
    provenance: "raw" as const,
  };
}

// ---------------- daily plan ----------------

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
  /** Suggested ordering: 1 = first thing, 3 = last. */
  order: number;
}

export interface DailyPlanResponse {
  generatedAt: number;
  /** "kimi" | "gemini" | "fallback" — which provider produced the plan. */
  provenance: "kimi" | "gemini" | "fallback";
  items: DailyPlanItem[];
}

const DAILY_PLAN_SYSTEM_PROMPT = `You are the Storied agent's daily planner. Given a learner's level, native language (L1), recent weak spots, and reading streak, produce a 3-step plan they can follow today inside the Storied app.

OUTPUT FORMAT (STRICT — JSON only, no commentary, no markdown fence):
{
  "items": [
    { "id": "<short slug>", "title": "<5-9 word imperative>", "body": "<one short sentence, 12-25 words>" }
  ]
}

CONSTRAINTS
- Exactly 3 items.
- Phrase titles as imperatives ("Open the next chapter", "Drill three flashcards").
- Body should reference the learner's actual data when possible (their CEFR, weak spots, streak).
- Tone: warm, literary, never patronising. The planner is the agent itself, not a coach.
- No commentary, no markdown headings — only the JSON above.`;

export async function handleDailyPlan(req: DailyPlanRequest): Promise<DailyPlanResponse> {
  const userPayload = JSON.stringify(
    {
      cefr: req.cefr,
      l1: req.l1,
      weak_spots: req.weakSpots ?? [],
      streak_days: req.streak ?? 0,
      recent_books: req.recentBooks ?? [],
    },
    null,
    2,
  );

  const llm = await tryLlmChat(
    {
      temperature: 0.6,
      maxTokens: 800,
      messages: [
        { role: "system", content: DAILY_PLAN_SYSTEM_PROMPT },
        {
          role: "user",
          content: `Learner profile:\n${userPayload}\n\nProduce today's plan.`,
        },
      ],
    },
    "agent.daily-plan",
  );

  if (llm) {
    try {
      const match = llm.content.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]) as { items?: Array<{ id?: unknown; title?: unknown; body?: unknown }> };
        const items: DailyPlanItem[] = (parsed.items ?? [])
          .filter(
            (it): it is { id: string; title: string; body: string } =>
              typeof it.id === "string" &&
              typeof it.title === "string" &&
              typeof it.body === "string",
          )
          .slice(0, 3)
          .map((it, i) => ({ id: it.id, title: it.title, body: it.body, order: i + 1 }));
        if (items.length === 3) {
          return { generatedAt: Date.now(), provenance: llm.source, items };
        }
      }
    } catch {
      // fallthrough to deterministic
    }
  }

  // Deterministic fallback. Uses the user's data so it isn't generic.
  const weakHint =
    req.weakSpots && req.weakSpots.length > 0
      ? `Watch for ${req.weakSpots[0]} patterns again.`
      : "Reply to the character mid-chapter so the agent learns your patterns.";
  const items: DailyPlanItem[] = [
    {
      id: "open-chapter",
      title: "Open the next chapter at your level",
      body: `Continue where you left off — chapters render at ${req.cefr}.`,
      order: 1,
    },
    {
      id: "tutor-reply",
      title: "Reply to the character once",
      body: weakHint,
      order: 2,
    },
    {
      id: "review-flashcards",
      title: "Run a 3-card vocabulary drill",
      body: `${(req.streak ?? 0) > 0 ? `Day ${req.streak} of your streak — ` : ""}finish the queue in your Lexicon.`,
      order: 3,
    },
  ];
  return { generatedAt: Date.now(), provenance: "fallback", items };
}

// ---------------- book recommendation ----------------

export interface RecommendBookRequest {
  cefr: CefrLevel;
  l1: string;
  /** Top weak-spot detector ids from the user's tutor log. */
  weakSpots?: string[];
  /** A short list of recently-saved vocab words; helps the LLM pick a story
   *  whose tone/theme matches what the user is already learning. */
  savedWords?: string[];
  /** Books the learner already has open / has read. */
  recentBooks?: string[];
  /** Library available to recommend from (server filters to only return
   *  one of these). Sent so the agent doesn't recommend something we don't
   *  have content for. */
  libraryBookIds: string[];
}

export interface RecommendBookResponse {
  bookId: string;
  reason: string;
  provenance: "kimi" | "gemini" | "fallback";
  generatedAt: number;
}

const RECOMMEND_SYSTEM_PROMPT = `You are the Storied agent, recommending the next public-domain book for a learner from a fixed library. You have their CEFR level, native language (L1), recent grammar weak spots, recently-saved vocabulary, and which books they already have open.

OUTPUT FORMAT (STRICT — JSON only, no commentary, no markdown fence):
{
  "bookId": "<one of the libraryBookIds>",
  "reason": "<one short sentence, 12-25 words, in English at the learner's CEFR>"
}

CONSTRAINTS
- Pick exactly one bookId from libraryBookIds.
- Prefer a book the learner does NOT have in recentBooks unless the recent set is the entire library.
- The reason should mention WHY this fits — tone, structure, level fit, or how it works around a recent weak spot.
- No commentary, no markdown headings — only the JSON above.`;

export async function handleRecommendBook(
  req: RecommendBookRequest,
): Promise<RecommendBookResponse> {
  if (!req.libraryBookIds || req.libraryBookIds.length === 0) {
    throw new Error("libraryBookIds required");
  }

  const userPayload = JSON.stringify(
    {
      cefr: req.cefr,
      l1: req.l1,
      weak_spots: req.weakSpots ?? [],
      saved_words: (req.savedWords ?? []).slice(0, 10),
      recent_books: req.recentBooks ?? [],
      library_book_ids: req.libraryBookIds,
    },
    null,
    2,
  );

  const llm = await tryLlmChat(
    {
      temperature: 0.4,
      maxTokens: 350,
      messages: [
        { role: "system", content: RECOMMEND_SYSTEM_PROMPT },
        {
          role: "user",
          content: `Learner profile + library:\n${userPayload}\n\nWhich book should they read next?`,
        },
      ],
    },
    "agent.recommend-book",
  );

  if (llm) {
    try {
      const match = llm.content.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]) as { bookId?: unknown; reason?: unknown };
        if (
          typeof parsed.bookId === "string" &&
          typeof parsed.reason === "string" &&
          req.libraryBookIds.includes(parsed.bookId)
        ) {
          return {
            bookId: parsed.bookId,
            reason: parsed.reason,
            provenance: llm.source,
            generatedAt: Date.now(),
          };
        }
      }
    } catch {
      // fallthrough to deterministic
    }
  }

  // Deterministic fallback: first un-read book in the library, otherwise
  // the first one. The reason mentions the actual data point we keyed off.
  const recent = new Set(req.recentBooks ?? []);
  const candidate =
    req.libraryBookIds.find((id) => !recent.has(id)) ?? req.libraryBookIds[0];
  const reason =
    (req.weakSpots?.[0]
      ? `A change of pace from your recent reads — and a gentler structure to keep practising ${req.weakSpots[0]}.`
      : `A natural next read at your ${req.cefr} level — you haven't opened it yet.`);
  return {
    bookId: candidate,
    reason,
    provenance: "fallback",
    generatedAt: Date.now(),
  };
}

// ---------------- summarize chapter ----------------

export interface SummarizeChapterRequest {
  chapterText: string;
  cefr: CefrLevel;
  l1?: string;
}

export interface SummarizeChapterResponse {
  generatedAt: number;
  provenance: "kimi" | "gemini" | "fallback";
  /** 2-4 short sentences in the learner's CEFR. */
  summary: string;
}

const SUMMARIZE_SYSTEM_PROMPT = `You are the Storied agent. After a learner finishes a chapter, produce a compact recap so they can verify they followed the plot.

OUTPUT FORMAT
Plain prose. 2 to 4 short sentences, written at the learner's CEFR level. No bullet points, no headings, no commentary. Reference at least one named character from the source text.`;

export async function handleSummarizeChapter(req: SummarizeChapterRequest): Promise<SummarizeChapterResponse> {
  if (!req.chapterText?.trim()) throw new Error("chapterText required");

  const llm = await tryLlmChat(
    {
      temperature: 0.4,
      maxTokens: 350,
      messages: [
        { role: "system", content: SUMMARIZE_SYSTEM_PROMPT },
        {
          role: "user",
          content: `Target CEFR: ${req.cefr}\nLearner L1: ${req.l1 ?? "tr"}\n\nChapter text:\n${req.chapterText.slice(0, 4000)}\n\nWrite the recap.`,
        },
      ],
    },
    "agent.summarize-chapter",
  );

  if (llm && llm.content.length > 20) {
    return { generatedAt: Date.now(), provenance: llm.source, summary: llm.content.trim() };
  }

  // Fallback: first + last sentence of the chapter, lightly trimmed. Gives
  // the learner a deterministic recap when no LLM is reachable.
  const sentences = req.chapterText
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
  const summary =
    sentences.length === 0
      ? "The chapter ended."
      : sentences.length === 1
        ? sentences[0]
        : `${sentences[0]} … ${sentences[sentences.length - 1]}`;
  return { generatedAt: Date.now(), provenance: "fallback", summary };
}

// ---------------- introspection ----------------

export function backendStatus() {
  return {
    kimi: hasKimi(),
    gemini: hasGemini(),
    minimax: hasMinimax(),
    // Kimi key alone isn't enough to make chapters live-rewrite — there's a
    // KIMI_REWRITE_LIVE=1 gate on top so the demo doesn't burn API credit
    // on every chapter open. Surface it in BackendStatus so the user can
    // tell whether "Kimi: live" actually means rewrites are firing.
    kimiRewriteLive: process.env.KIMI_REWRITE_LIVE === "1",
    geminiRewriteLive: process.env.GEMINI_REWRITE_LIVE === "1",
    hermesGateway: Boolean(process.env.HERMES_GATEWAY_URL),
    skillVersion: "0.1.0",
    skillName: "storied",
    books: listBooks().map((b) => ({
      id: b.id,
      title: b.title,
      chapters: Object.values(b.chapters).length,
    })),
  };
}
