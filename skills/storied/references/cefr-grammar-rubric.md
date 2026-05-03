# CEFR grammar rubric — used by adaptive-rewriter

This document anchors the adaptive-rewriter's output decisions. It is
deliberately denser than CEFR-J or other granular rubrics — the intent is
not academic completeness but operational guidance for the rewriter agent.

## A1 (Beginner)

- **Sentence length**: 5–7 words on average.
- **Tense set**: Simple Present, Simple Past (regular verbs only — irregular allowed only in fixed expressions like *was, said, went*).
- **Vocabulary**: First 1000 BNC frequency band. Named entities and proper nouns always permitted.
- **Subordination depth**: 1 clause per sentence. Coordinate (`and`, `but`) but no subordinate clauses.
- **Reading rate**: 50–80 wpm.

## A2 (Elementary)

- **Sentence length**: 7–10 words.
- **Tense set**: + Future (`will`, `going to`), Past Continuous, basic modals (*can*, *can't*, *should*).
- **Vocabulary**: First 2000 BNC.
- **Subordination depth**: 1–2 clauses. Time and reason clauses introduced.
- **Reading rate**: 80–120 wpm.

## B1 (Intermediate) — DEMO TARGET

- **Sentence length**: 10–13 words.
- **Tense set**: + Present Perfect (sparing use), Past Perfect (only when narratively required), Conditionals 0 and 1.
- **Vocabulary**: First 3500 BNC.
- **Subordination depth**: 2 clauses. Relative clauses with *who*, *that*, *which* allowed.
- **Reading rate**: 120–160 wpm.

## B2 (Upper Intermediate)

- **Sentence length**: 13–18 words.
- **Tense set**: + Conditionals 2 and 3, Reported Speech, Passive voice (limited), modal perfects (`should have`).
- **Vocabulary**: First 5000 BNC + topical specialty.
- **Subordination depth**: 2–3 clauses. Embedded clauses allowed.
- **Reading rate**: 160–200 wpm.

## C1 (Advanced)

- **Sentence length**: unrestricted, with rhetorical balance.
- **Tense set**: full inventory including Subjunctive remnants and Future Perfect.
- **Vocabulary**: First 8000 BNC + literary registers.
- **Subordination depth**: unrestricted.
- **Reading rate**: 200–280 wpm.

## C2 (Mastery)

- **Native-near.** Rewriter passes the source through unchanged unless the original itself is archaic to a point that would impede modern comprehension.

---

## Cross-cutting rules

1. **Dialogue is sacred.** Rewrite narration freely; rewrite dialogue minimally. Keep a character's catchphrases verbatim.
2. **Atmosphere matters.** When two synonyms are equally valid at a CEFR level, prefer the more atmospheric / sensory one. *Cobbled* over *paved* if both are licensed.
3. **No moralising.** The rewriter does not soften violence or moral ambiguity in the source unless the content_rating policy in the user's market dictates it.
4. **Loanwords from the learner's L1 are not free passes.** A Turkish learner sees "fantastic" — that is a true cognate but a false friend in scope. Do not lean on cognates without checking `references/false-friends/{l1}.json`.
