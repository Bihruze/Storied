/**
 * Character-aware correction renderer. Mirrors the templates encoded in
 * skills/storied/assets/characters/{id}.yaml's in_character_corrections, but
 * runnable in the browser for instant feedback.
 */

import type { DetectedError } from "./transferErrors";

export interface CharacterCorrection {
  character: string;
  /** Spoken in-character line shown to the learner */
  snippet: string;
  /** Quiet pedagogical note shown beneath the snippet */
  explanation: string;
}

interface CharacterTemplates {
  characterDisplayName: string;
  byErrorId: Record<string, (rephrase: string) => string>;
  /** Fallback if no specific template matches */
  fallback: (rephrase: string) => string;
}

const sherlock: CharacterTemplates = {
  characterDisplayName: "Sherlock",
  byErrorId: {
    "tr-art-02": (r) =>
      `Did you mean — “${r}”? Precision, Watson — every detail matters in this profession.`,
    "tr-aspect-02": (r) =>
      `“${r}” The tense matters: yours is an unbroken thread, not a closed chapter.`,
    "tr-agreement-01": (r) =>
      `“${r}” A small letter, easily missed — the kind of detail criminals forget but I do not.`,
    "tr-pronoun-01": (r) =>
      `I shall infer the subject — but say it next time, Watson. “${r}” Brevity is a virtue; ambiguity is a vice.`,
    "tr-prep-01": (r) =>
      `“${r}” In English, time wears the preposition *at*, not *in*.`,
    "tr-prep-02": (r) =>
      `Arrived *in*, Watson. “${r}” One arrives *at* a small place and *in* a city.`,
  },
  fallback: (r) =>
    `Did you mean — “${r}”? A small adjustment, but the kind that survives translation.`,
};

// Watson — gentle, tutorly, frames corrections as friendly clarifications.
// Mirrors the templates in skills/storied/assets/characters/watson.yaml.
const watson: CharacterTemplates = {
  characterDisplayName: "Watson",
  byErrorId: {
    "tr-art-02": (r) =>
      `Did you mean to say “${r}”? It's a small word — *the* — but English insists on it when the thing is one we both already know about.`,
    "tr-aspect-02": (r) =>
      `Try “${r}.” *Since* and the present perfect travel together in English; it links the past to right now, where you still are.`,
    "tr-agreement-01": (r) =>
      `I think you meant “${r}” — that small *-s* on the verb after *he*, *she*, or *it*. It looks like nothing and means everything.`,
    "tr-pronoun-01": (r) =>
      `Holmes prefers brevity, but English does not — try starting with *I*. “${r}”`,
    "tr-prep-01": (r) =>
      `“${r}” — in English we meet *at* an hour, not *in* one.`,
    "tr-prep-02": (r) =>
      `We *arrive at* a small place, *arrive in* a city: “${r}.”`,
  },
  fallback: (r) =>
    `Watson sets his pen down. “Try ‘${r}’ — that's the form an English reader would expect.”`,
};

// Elizabeth Bennet — sharp wit, teasing precision. Mirrors the templates
// in skills/storied/assets/characters/elizabeth-bennet.yaml.
const elizabeth: CharacterTemplates = {
  characterDisplayName: "Elizabeth",
  byErrorId: {
    "tr-art-02": (r) =>
      `“${r}”, surely. We are speaking of one specific door, are we not, and not the abstract idea of doors in general?`,
    "tr-aspect-02": (r) =>
      `“${r}” — the *have* makes the difference. The action begun in the past has not quite released its hold on the present.`,
    "tr-agreement-01": (r) =>
      `“${r}”, if you please. *He* prefers his verbs with their proper *-s*; English is no less particular than Lady Catherine.`,
    "tr-pronoun-01": (r) =>
      `Begin with *I*, dear reader. “${r}.” English is not so polite as to infer the speaker.`,
  },
  fallback: (r) =>
    `Elizabeth pauses with the air of someone determined not to laugh aloud at the syntax. “Perhaps you meant ‘${r}’?”`,
};

// Generic narrator-style template used when a book's primary character has
// no hand-authored persona pack. The voice stays neutral so Gatsby or Alice
// don't sound like Sherlock when the bespoke template is missing.
const generic = (displayName: string): CharacterTemplates => ({
  characterDisplayName: displayName,
  byErrorId: {},
  fallback: (r) =>
    `${displayName} pauses, then quietly mirrors the line back: “${r}”`,
});

const CHARACTERS: Record<string, CharacterTemplates> = {
  "sherlock-holmes": sherlock,
  "john-watson": watson,
  "elizabeth-bennet": elizabeth,
};

const DISPLAY_NAMES: Record<string, string> = {
  "jay-gatsby": "Gatsby",
  "alice": "Alice",
  "narrator": "The narrator",
};

const explanationByCategory: Record<string, string> = {
  article:
    "English is fond of definite articles where Turkish leaves them out. The accusative ending in Turkish (kapı-yı) already implies definiteness; English needs ‘the’ to do that work.",
  verb_aspect:
    "Turkish present and past forms cover wider aspectual ground than their English cousins. ‘Since’ and ‘for’ + a duration usually demand the present perfect.",
  word_order:
    "Turkish is verb-final; English is subject–verb–object. Watch the placement of the verb in subordinate clauses.",
  preposition:
    "Turkish’s case suffixes don’t map 1-to-1 to English prepositions. ‘At’ for points in time, ‘in’ for inside something, ‘on’ for surfaces and days.",
  subject_pronoun:
    "Turkish is pro-drop — verbs carry the subject. English needs the pronoun spelled out, even when context makes it obvious.",
  agreement:
    "English marks third-person singular present with -s. Turkish has no equivalent.",
};

export function renderCharacterCorrection(
  characterId: string,
  err: DetectedError,
): CharacterCorrection | null {
  const templates =
    CHARACTERS[characterId] ??
    generic(DISPLAY_NAMES[characterId] ?? "The character");

  const builder = templates.byErrorId[err.id] ?? templates.fallback;
  return {
    character: templates.characterDisplayName,
    snippet: builder(err.correctedRephrase),
    explanation:
      explanationByCategory[err.category] ??
      "A pattern Turkish speakers commonly carry into English. Worth a second look.",
  };
}
