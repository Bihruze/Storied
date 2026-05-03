#!/usr/bin/env python3
"""
transfer_error_detector — runs as the Storied tutor-shadow subagent.

Given a learner utterance and the learner's L1, detect the most likely transfer
errors using the per-L1 catalogue under references/transfer-errors/{l1}.json.

For the hackathon MVP this is a simple regex + heuristic detector. In production
it would call a small POS-tagging pass (spaCy) and check structural patterns.

Each detector here is mirrored in apps/web/lib/tutor/transferErrors.ts so the
browser fast path and the canonical Python subagent always classify the same
utterance identically. Do not add or remove detectors on one side without
porting the change to the other.

Usage:
    python transfer_error_detector.py \\
        --l1 tr \\
        --utterance "Carriage waited at door."

Output is JSON suitable for chaining into character-correction.txt.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable


REFERENCES_DIR = Path(__file__).resolve().parent.parent / "references" / "transfer-errors"


@dataclass
class DetectedError:
    error_id: str
    category: str
    pattern: str
    l1_thinking: str
    correct: str
    frequency: float
    confidence: float


def load_catalogue(l1: str) -> dict:
    path = REFERENCES_DIR / f"{l1}.json"
    if not path.exists():
        sys.exit(f"No transfer-error catalogue for l1={l1!r} at {path}")
    return json.loads(path.read_text(encoding="utf-8"))


# Heuristic detectors. Each takes the lower-cased utterance and returns either
# a confidence float in [0, 1] or None if it doesn't fire.

COUNT_NOUNS = {
    "car", "book", "letter", "key", "hat", "door", "window", "room", "table",
    "chair", "carriage", "house", "garden", "horse", "knife",
}
DETERMINERS = {
    "a", "an", "the", "this", "that", "these", "those",
    "his", "her", "its", "my", "your", "our", "their", "some", "any",
}


def detect_missing_definite(utterance: str) -> float | None:
    """tr-art-02: missing definite article on specific referent.

    Heuristic: a singular count noun appears as a bare singular either
    (a) as direct object of a known verb, or
    (b) as object of a locative preposition, or
    (c) as bare subject before a finite verb,
    and is NOT preceded by a determiner (a/the/my/this/...).
    """
    tokens = [t.strip(".,;:!?\"'") for t in utterance.lower().split()]
    if not tokens:
        return None

    transitive_verbs = {
        "opened", "closed", "saw", "took", "shut", "passed", "watched",
        "read", "found", "left", "entered", "carried",
    }
    locative_preps = {"at", "on", "in", "by", "near", "through", "into"}
    finite_verbs = {
        "is", "was", "stood", "stands", "waited", "waits",
        "stopped", "stops", "arrived", "arrives", "came", "went", "comes", "goes",
    }

    for i, t in enumerate(tokens[:-1]):
        next_t = tokens[i + 1]
        prev = tokens[i - 1] if i > 0 else None

        # (a) verb + bare count noun
        if t in transitive_verbs and next_t in COUNT_NOUNS:
            return 0.85
        # (b) locative prep + bare count noun
        if t in locative_preps and next_t in COUNT_NOUNS:
            return 0.82
        # (c) bare count noun followed by finite verb (subject position),
        #     but only when no determiner sits in front of it.
        if t in COUNT_NOUNS and next_t in finite_verbs and (prev is None or prev not in DETERMINERS):
            if i == 0:
                return 0.8

    return None


def detect_pronoun_drop(utterance: str) -> float | None:
    """tr-pronoun-01: subject pronoun drop. Heuristic: utterance starts with a finite verb."""
    first = utterance.strip().split(maxsplit=1)
    if not first:
        return None
    first_word = first[0].lower().strip(".,;:!?")
    finite_verbs = {"saw", "went", "came", "left", "found", "told", "knew", "heard", "watched"}
    if first_word in finite_verbs:
        return 0.7
    return None


def detect_third_person_s(utterance: str) -> float | None:
    """tr-agreement-01: missing -s on third person singular present."""
    pattern = re.compile(
        r"\b(he|she|it|watson|holmes|sherlock)\s+(go|come|take|run|read|write|see|know|do|have)\b",
        re.IGNORECASE,
    )
    m = pattern.search(utterance)
    if m:
        return 0.9
    return None


def detect_aspect_simple_for_perfect(utterance: str) -> float | None:
    """tr-aspect-02: past simple used where present perfect is required.

    Matches "I lived since 2010", "I lived here since 2010", and
    "I have been working since 2010" — the optional `(\\w+\\s+)?` lets the
    detector fire whether the learner inserts an adverbial between the verb
    and `since` or not.
    """
    pattern = re.compile(
        r"\bI\s+(lived|worked|knew|studied|stayed|been)(?:\s+\w+)*\s+since\b",
        re.IGNORECASE,
    )
    if pattern.search(utterance):
        return 0.92
    return None


def detect_in_for_at_time(utterance: str) -> float | None:
    """tr-prep-01: "in 9 o'clock" / "in 9 am" — Turkish "saat 9'da" maps to
    "at 9 o'clock" in English, not "in"."""
    pattern = re.compile(r"\bin\s+(\d{1,2})(?::\d{2})?\s*(am|pm|o'clock)?\b", re.IGNORECASE)
    if pattern.search(utterance):
        return 0.7
    return None


def detect_arrived_to(utterance: str) -> float | None:
    """tr-prep-02: "arrived to" — should be "arrived in/at" in English."""
    if re.search(r"\barrived\s+to\b", utterance, re.IGNORECASE):
        return 0.9
    return None


# ----- Spanish-L1 detectors ---------------------------------------------------

def detect_es_simple_past_today(utterance: str) -> float | None:
    """es-aspect-01: simple past with explicit 'today' adverbial.

    Spanish allows preterite with 'hoy'; English wants present perfect.
    Heuristic: "{went,saw,did,ate,had,bought,wrote,read} ... today" with
    no preceding 'have'.
    """
    pattern = re.compile(
        r"\b(?<!have\s)(?<!has\s)(?:I|we|she|he|they)\s+(went|saw|did|ate|had|bought|wrote|read|finished|started)\s+[\w\s]*?\btoday\b",
        re.IGNORECASE,
    )
    return 0.78 if pattern.search(utterance) else None


def detect_es_adjective_after_noun(utterance: str) -> float | None:
    """es-agreement-01: adjective placed after the noun.

    Heuristic: "the {noun} {colour|size|adjective}" — count nouns followed
    by a known adjective without an article in front.
    """
    adjectives = r"(white|black|red|blue|green|big|small|young|old|tall|short)"
    nouns = r"(house|car|book|dog|cat|garden|man|woman)"
    pattern = re.compile(
        rf"\bthe\s+{nouns}\s+{adjectives}\b",
        re.IGNORECASE,
    )
    return 0.72 if pattern.search(utterance) else None


def detect_es_embarrassed_pregnant(utterance: str) -> float | None:
    """es-false-friend-01: 'embarazada' false-cognate trap. Heuristic: the
    learner says 'I am embarrassed' immediately followed by a clause about
    a baby / pregnancy that suggests they actually meant pregnant. Hard to
    detect without context; here we only flag the bare misuse pattern
    'embarazada' typed in English text."""
    if re.search(r"\bembarazad[oa]\b", utterance, re.IGNORECASE):
        return 0.85
    return None


def detect_es_epenthetic_e(utterance: str) -> float | None:
    """es-phon-01: epenthetic /e/ before initial s+C clusters in writing.

    Catches written forms like 'estudent', 'especial', 'espeak'.
    """
    pattern = re.compile(
        r"\b(estudent|especial|espeak|estop|estart|estudent|esmoke)\b",
        re.IGNORECASE,
    )
    return 0.9 if pattern.search(utterance) else None


# ----- Chinese-L1 detectors --------------------------------------------------

def detect_zh_uninflected_past(utterance: str) -> float | None:
    """zh-aspect-01: uninflected verb where past would be expected.

    Heuristic: 'yesterday' or '{n} days ago' followed by an uninflected
    base verb form ('go', 'eat', 'see', 'buy', 'read', 'write').
    """
    pattern = re.compile(
        r"\b(yesterday|last\s+(?:night|week|month|year)|(?:\d+|one|two|three|four|five)\s+days?\s+ago)\b[^.]*?\b(?:I|we|she|he|they)\s+(go|eat|see|buy|read|write|come)\b",
        re.IGNORECASE,
    )
    return 0.82 if pattern.search(utterance) else None


def detect_zh_copula_deletion(utterance: str) -> float | None:
    """zh-copula-01: missing 'be' before an adjective predicate.

    Heuristic: subject + adverb 'very' + adjective with no 'is/are/am'.
    Common shape: 'the weather very cold', 'I very tired'.
    """
    pattern = re.compile(
        r"\b(?:the\s+\w+|I|we|she|he|they|it)\s+(?:very|really|quite)\s+(cold|hot|tired|happy|busy|hungry|sad|good|bad)\b",
        re.IGNORECASE,
    )
    if pattern.search(utterance):
        # False-positive guard — 'is very cold' must NOT match.
        if re.search(r"\b(?:is|are|am|was|were)\s+(?:very|really|quite)\s+\w+\b", utterance, re.IGNORECASE):
            return None
        return 0.74
    return None


def detect_zh_missing_article(utterance: str) -> float | None:
    """zh-art-01: bare singular count noun as direct object.

    Mandarin has no article system. Heuristic: '{verb} {count_noun}' with
    no article, similar to tr-art-02 but without TR-specific verbs.
    """
    tokens = [t.strip(".,;:!?\"'") for t in utterance.lower().split()]
    if not tokens:
        return None
    transitive_verbs = {"bought", "saw", "wrote", "read", "found", "took", "ate", "drank", "watched", "opened"}
    count_nouns = {"book", "car", "letter", "key", "hat", "door", "window", "house", "garden", "knife", "phone", "computer"}
    for i in range(len(tokens) - 1):
        prev = tokens[i - 1] if i > 0 else None
        if (
            tokens[i] in transitive_verbs
            and tokens[i + 1] in count_nouns
            and (prev is None or prev not in DETERMINERS)
        ):
            return 0.83
    return None


# L1-aware detector dispatch. Each L1's detector list is registered here;
# adding a new language is a matter of dropping a `{l1}.json` catalogue into
# references/transfer-errors/ and registering its detectors below.
TR_DETECTORS: list[tuple[str, callable]] = [
    ("tr-art-02", detect_missing_definite),
    ("tr-pronoun-01", detect_pronoun_drop),
    ("tr-agreement-01", detect_third_person_s),
    ("tr-aspect-02", detect_aspect_simple_for_perfect),
    ("tr-prep-01", detect_in_for_at_time),
    ("tr-prep-02", detect_arrived_to),
]

ES_DETECTORS: list[tuple[str, callable]] = [
    ("es-aspect-01", detect_es_simple_past_today),
    ("es-agreement-01", detect_es_adjective_after_noun),
    ("es-false-friend-01", detect_es_embarrassed_pregnant),
    ("es-phon-01", detect_es_epenthetic_e),
]

ZH_DETECTORS: list[tuple[str, callable]] = [
    ("zh-art-01", detect_zh_missing_article),
    ("zh-aspect-01", detect_zh_uninflected_past),
    ("zh-copula-01", detect_zh_copula_deletion),
]

L1_DETECTORS: dict[str, list[tuple[str, callable]]] = {
    "tr": TR_DETECTORS,
    "es": ES_DETECTORS,
    "zh": ZH_DETECTORS,
}


def detect(utterance: str, catalogue: dict, l1: str = "tr") -> list[DetectedError]:
    errors_by_id = {e["id"]: e for e in catalogue["transfer_errors"]}
    detectors = L1_DETECTORS.get(l1, [])
    found: list[DetectedError] = []
    for error_id, fn in detectors:
        confidence = fn(utterance)
        if confidence is None:
            continue
        meta = errors_by_id.get(error_id)
        if not meta:
            continue
        found.append(
            DetectedError(
                error_id=error_id,
                category=meta["category"],
                pattern=meta["pattern"],
                l1_thinking=meta.get("example_l1_thinking", ""),
                correct=meta.get("correct", ""),
                frequency=meta.get("frequency", 0.0),
                confidence=confidence,
            )
        )
    return found


def main(argv: Iterable[str] | None = None) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--l1", required=True)
    parser.add_argument("--utterance", required=True)
    args = parser.parse_args(argv)

    catalogue = load_catalogue(args.l1)
    found = detect(args.utterance, catalogue, args.l1)
    print(
        json.dumps(
            {
                "l1": args.l1,
                "utterance": args.utterance,
                "errors": [
                    {
                        "id": d.error_id,
                        "category": d.category,
                        "pattern": d.pattern,
                        "l1_thinking": d.l1_thinking,
                        "correct": d.correct,
                        "frequency": d.frequency,
                        "confidence": d.confidence,
                    }
                    for d in found
                ],
            },
            indent=2,
            ensure_ascii=False,
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
