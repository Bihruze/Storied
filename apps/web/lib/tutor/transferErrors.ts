/**
 * Transfer-error detector — TypeScript port of
 * skills/storied/scripts/transfer_error_detector.py.
 *
 * Runs the same heuristic patterns the Python script does, but in the
 * browser, so the learner sees a correction immediately after they type.
 * The Python script remains the canonical reference for production
 * (pos-tagged, more sophisticated) and is loaded by the Hermes Skill
 * subagent. This TS port is the live-feedback path.
 */

import catalogueTr from "./transfer-errors-tr.json";
import catalogueEs from "./transfer-errors-es.json";
import catalogueZh from "./transfer-errors-zh.json";

export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface CatalogueEntry {
  id: string;
  category: string;
  pattern: string;
  example_l1_thinking: string;
  correct: string;
  frequency: number;
  first_introduced_cefr: CefrLevel;
  common_until_cefr: CefrLevel;
  tutor_strategy: string;
}

interface Catalogue {
  l1: string;
  language_name: string;
  version: string;
  transfer_errors: CatalogueEntry[];
}

const CATALOGUES: Record<string, Catalogue> = {
  tr: catalogueTr as Catalogue,
  es: catalogueEs as Catalogue,
  zh: catalogueZh as Catalogue,
};

// Detector inventories MUST match
// skills/storied/scripts/transfer_error_detector.py exactly. Both sides
// classify the same utterance the same way; if you add a token to one set
// here, port it to Python (and vice versa).
const COUNT_NOUNS = new Set([
  "car", "book", "letter", "key", "hat", "door", "window", "room", "table",
  "chair", "carriage", "house", "garden", "horse", "knife",
]);
const TRANSITIVE_VERBS = new Set([
  "opened", "closed", "saw", "took", "shut", "passed", "watched",
  "read", "found", "left", "entered", "carried",
]);
const LOCATIVE_PREPS = new Set(["at", "on", "in", "by", "near", "through", "into"]);
const FINITE_VERBS = new Set([
  "is", "was", "stood", "stands", "waited", "waits",
  "stopped", "stops", "arrived", "arrives", "came", "went", "comes", "goes",
]);
const PRO_DROP_FINITE = new Set([
  "saw", "went", "came", "left", "found", "told", "knew", "heard", "watched",
]);
const DETERMINERS = new Set([
  "a", "an", "the", "this", "that", "these", "those",
  "his", "her", "its", "my", "your", "our", "their", "some", "any",
]);

const tokensOf = (utterance: string): string[] =>
  utterance
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(/[.,;:!?'"‘’“”]/g, ""))
    .filter(Boolean);

type DetectorFn = (utterance: string, tokens: string[]) => number | null;

const detectMissingDefinite: DetectorFn = (_, tokens) => {
  for (let i = 0; i < tokens.length - 1; i++) {
    const t = tokens[i];
    const next = tokens[i + 1];
    const prev = i > 0 ? tokens[i - 1] : null;

    // (a) verb + bare count noun
    if (TRANSITIVE_VERBS.has(t) && COUNT_NOUNS.has(next)) return 0.85;
    // (b) locative prep + bare count noun
    if (LOCATIVE_PREPS.has(t) && COUNT_NOUNS.has(next)) return 0.82;
    // (c) bare count noun in subject position before finite verb, with no
    //     determiner sitting in front of the noun.
    if (
      i === 0 &&
      COUNT_NOUNS.has(t) &&
      FINITE_VERBS.has(next) &&
      (prev === null || !DETERMINERS.has(prev))
    ) {
      return 0.8;
    }
  }
  return null;
};

const detectPronounDrop: DetectorFn = (_, tokens) => {
  if (!tokens.length) return null;
  if (PRO_DROP_FINITE.has(tokens[0])) return 0.7;
  return null;
};

const detectThirdPersonS: DetectorFn = (utterance) => {
  const re = /\b(he|she|it|watson|holmes|sherlock)\s+(go|come|take|run|read|write|see|know|do|have)\b/i;
  return re.test(utterance) ? 0.9 : null;
};

const detectAspectSimpleForPerfect: DetectorFn = (utterance) => {
  // Matches "I lived since 2010" and "I lived here since 2010" — the
  // optional adverbial group lets the detector fire whether the learner
  // inserts a location/time word between the verb and `since` or not.
  const re = /\bI\s+(lived|worked|knew|studied|stayed|been)(?:\s+\w+)*\s+since\b/i;
  return re.test(utterance) ? 0.92 : null;
};

const detectInForAtTime: DetectorFn = (utterance) => {
  const re = /\bin\s+(\d{1,2})(?::\d{2})?\s*(am|pm|o'clock)?\b/i;
  return re.test(utterance) ? 0.7 : null;
};

const detectArrivedTo: DetectorFn = (utterance) => {
  const re = /\barrived\s+to\b/i;
  return re.test(utterance) ? 0.9 : null;
};

const TR_DETECTORS: Array<{ id: string; fn: DetectorFn }> = [
  { id: "tr-art-02", fn: detectMissingDefinite },
  { id: "tr-pronoun-01", fn: detectPronounDrop },
  { id: "tr-agreement-01", fn: detectThirdPersonS },
  { id: "tr-aspect-02", fn: detectAspectSimpleForPerfect },
  { id: "tr-prep-01", fn: detectInForAtTime },
  { id: "tr-prep-02", fn: detectArrivedTo },
];

// ----- Spanish-L1 detectors --------------------------------------------------

const detectEsSimplePastToday: DetectorFn = (utterance) => {
  // es-aspect-01: "I went to the gym today" — Spanish allows preterite
  // with 'today'; English wants present perfect.
  const re =
    /\b(?:I|we|she|he|they)\s+(went|saw|did|ate|had|bought|wrote|read|finished|started)\s+[\w\s]*?\btoday\b/i;
  // Skip if 'have/has' precedes the verb (already correct).
  if (/\b(have|has)\s+\w+ed\b[^.]*?\btoday\b/i.test(utterance)) return null;
  return re.test(utterance) ? 0.78 : null;
};

const detectEsAdjAfterNoun: DetectorFn = (utterance) => {
  // es-agreement-01: "the house white" — adjective placed after the noun.
  const re =
    /\bthe\s+(house|car|book|dog|cat|garden|man|woman)\s+(white|black|red|blue|green|big|small|young|old|tall|short)\b/i;
  return re.test(utterance) ? 0.72 : null;
};

const detectEsEmbarazada: DetectorFn = (utterance) => {
  // es-false-friend-01: literal Spanish 'embarazada' typed in English text.
  return /\bembarazad[oa]\b/i.test(utterance) ? 0.85 : null;
};

const detectEsEpentheticE: DetectorFn = (utterance) => {
  // es-phon-01: epenthetic /e/ in writing. Catches 'estudent', 'especial'.
  return /\b(estudent|especial|espeak|estop|estart|esmoke)\b/i.test(utterance)
    ? 0.9
    : null;
};

const ES_DETECTORS: Array<{ id: string; fn: DetectorFn }> = [
  { id: "es-aspect-01", fn: detectEsSimplePastToday },
  { id: "es-agreement-01", fn: detectEsAdjAfterNoun },
  { id: "es-false-friend-01", fn: detectEsEmbarazada },
  { id: "es-phon-01", fn: detectEsEpentheticE },
];

// ----- Chinese-L1 detectors --------------------------------------------------

const detectZhUninflectedPast: DetectorFn = (utterance) => {
  // zh-aspect-01: 'yesterday/last week' followed by uninflected verb.
  const re =
    /\b(yesterday|last\s+(?:night|week|month|year)|(?:\d+|one|two|three|four|five)\s+days?\s+ago)\b[^.]*?\b(?:I|we|she|he|they)\s+(go|eat|see|buy|read|write|come)\b/i;
  return re.test(utterance) ? 0.82 : null;
};

const detectZhCopulaDeletion: DetectorFn = (utterance) => {
  // zh-copula-01: subject + adverb 'very/really/quite' + adjective with no
  // 'is/are/am'. Requires a guard so 'is very cold' doesn't match.
  if (/\b(?:is|are|am|was|were)\s+(?:very|really|quite)\s+\w+\b/i.test(utterance)) {
    return null;
  }
  const re =
    /\b(?:the\s+\w+|I|we|she|he|they|it)\s+(?:very|really|quite)\s+(cold|hot|tired|happy|busy|hungry|sad|good|bad)\b/i;
  return re.test(utterance) ? 0.74 : null;
};

const detectZhMissingArticle: DetectorFn = (_, tokens) => {
  // zh-art-01: bare singular count noun as direct object. Same shape as
  // detectMissingDefinite but with a verb / noun set tuned to ZH-flavoured
  // English (no verb is TR-specific).
  const transitiveVerbs = new Set([
    "bought", "saw", "wrote", "read", "found", "took", "ate", "drank", "watched", "opened",
  ]);
  const countNouns = new Set([
    "book", "car", "letter", "key", "hat", "door", "window", "house", "garden", "knife", "phone", "computer",
  ]);
  for (let i = 0; i < tokens.length - 1; i++) {
    const prev = i > 0 ? tokens[i - 1] : null;
    if (
      transitiveVerbs.has(tokens[i]) &&
      countNouns.has(tokens[i + 1]) &&
      (prev === null || !DETERMINERS.has(prev))
    ) {
      return 0.83;
    }
  }
  return null;
};

const ZH_DETECTORS: Array<{ id: string; fn: DetectorFn }> = [
  { id: "zh-art-01", fn: detectZhMissingArticle },
  { id: "zh-aspect-01", fn: detectZhUninflectedPast },
  { id: "zh-copula-01", fn: detectZhCopulaDeletion },
];

// L1-aware detector dispatch. Mirrors the Python script's L1_DETECTORS map.
const L1_DETECTORS: Record<string, Array<{ id: string; fn: DetectorFn }>> = {
  tr: TR_DETECTORS,
  es: ES_DETECTORS,
  zh: ZH_DETECTORS,
};

export interface DetectedError {
  id: string;
  category: string;
  pattern: string;
  l1Thinking: string;
  correct: string;
  frequency: number;
  confidence: number;
  /** A pretty rephrased form of `correct` ready to drop into a character line */
  correctedRephrase: string;
}

function applyCorrectionToUtterance(utterance: string, errorId: string): string {
  // Light heuristic: produce a corrected rephrase suitable for an in-character
  // echo. Keeps the learner's framing where possible, fixes the targeted bit.
  let s = utterance.trim();

  if (errorId === "tr-art-02") {
    // Insert "the " before nouns we know about, in object/locative slots.
    s = s.replace(
      /\b(opened|closed|saw|took|shut|passed|watched|read|found|left|entered|carried)\s+(car|book|letter|key|hat|door|window|room|table|chair|carriage|house|garden|horse|knife)\b/gi,
      (_, v: string, n: string) => `${v} the ${n}`,
    );
    s = s.replace(
      /\b(at|on|in|by|near|through|into)\s+(car|book|letter|key|hat|door|window|room|table|chair|carriage|house|garden|horse|knife)\b/gi,
      (_, p: string, n: string) => `${p} the ${n}`,
    );
    // bare count noun at sentence start before finite verb
    s = s.replace(
      /^(car|book|letter|key|hat|door|window|room|table|chair|carriage|house|garden|horse|knife)\s+(is|was|stood|stands|waited|waits|stopped|stops|arrived|arrives|came|went|comes|goes)\b/i,
      (_, n: string, v: string) =>
        `The ${n.toLowerCase()} ${v}`.replace(/^./, (c) => c.toUpperCase()),
    );
  } else if (errorId === "tr-aspect-02") {
    s = s.replace(
      /\bI\s+(lived|worked|knew|studied|stayed)\s+/i,
      (_, v: string) => `I have ${stemPast(v)} `,
    );
  } else if (errorId === "tr-agreement-01") {
    s = s.replace(
      /\b(he|she|it|watson|holmes|sherlock)\s+(go|come|take|run|read|write|see|know|do|have)\b/i,
      (_, subj: string, v: string) => `${subj} ${addS(v)}`,
    );
  } else if (errorId === "tr-pronoun-01") {
    s = `I ${s.charAt(0).toLowerCase()}${s.slice(1)}`;
  } else if (errorId === "tr-prep-01") {
    s = s.replace(/\bin\s+(\d{1,2}(?::\d{2})?)/i, (_, t: string) => `at ${t}`);
  } else if (errorId === "tr-prep-02") {
    s = s.replace(/\barrived\s+to\b/i, "arrived in");
  }

  // Capitalise first letter and ensure trailing period
  if (s.length) s = s.charAt(0).toUpperCase() + s.slice(1);
  if (!/[.!?]$/.test(s)) s += ".";
  return s;
}

function stemPast(simplePast: string): string {
  // Just map the few we care about
  const map: Record<string, string> = {
    lived: "lived",
    worked: "worked",
    knew: "known",
    studied: "studied",
    stayed: "stayed",
  };
  return map[simplePast.toLowerCase()] ?? simplePast;
}

function addS(verb: string): string {
  const v = verb.toLowerCase();
  if (v === "have") return "has";
  if (v === "do") return "does";
  if (v === "go") return "goes";
  if (/(s|sh|ch|x|z|o)$/.test(v)) return `${v}es`;
  if (/[^aeiou]y$/.test(v)) return `${v.slice(0, -1)}ies`;
  return `${v}s`;
}

export function detectTransferErrors(
  utterance: string,
  l1: string = "tr",
): DetectedError[] {
  const catalogue = CATALOGUES[l1];
  if (!catalogue) return [];
  const tokens = tokensOf(utterance);
  if (!tokens.length) return [];

  const detectors = L1_DETECTORS[l1] ?? [];
  if (detectors.length === 0) return [];

  const byId = new Map(catalogue.transfer_errors.map((e) => [e.id, e]));
  const found: DetectedError[] = [];

  for (const { id, fn } of detectors) {
    const confidence = fn(utterance, tokens);
    if (confidence === null) continue;
    const meta = byId.get(id);
    if (!meta) continue;
    found.push({
      id,
      category: meta.category,
      pattern: meta.pattern,
      l1Thinking: meta.example_l1_thinking,
      correct: meta.correct,
      frequency: meta.frequency,
      confidence,
      correctedRephrase: applyCorrectionToUtterance(utterance, id),
    });
  }

  // Highest-confidence first
  found.sort((a, b) => b.confidence - a.confidence);
  return found;
}

export function getCatalogue(l1: string = "tr"): Catalogue | undefined {
  return CATALOGUES[l1];
}
