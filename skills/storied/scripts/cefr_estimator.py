#!/usr/bin/env python3
"""
cefr_estimator — runs as the Storied level-probe subagent.

Given a transcript of three onboarding turns from a learner, estimate their
CEFR level. For the hackathon MVP this is a feature-counting heuristic; in
production it calls Kimi K2.6 with templates/level-probe.txt.

Usage:
    python cefr_estimator.py --transcript onboarding.json
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path


def count_clauses(sentence: str) -> int:
    return 1 + len(re.findall(r"\b(that|which|because|when|while|if|although|though)\b", sentence, re.IGNORECASE))


def has_present_perfect(text: str) -> bool:
    return bool(re.search(r"\b(have|has)\s+\w+ed\b", text, re.IGNORECASE))


def has_conditional(text: str) -> bool:
    return bool(
        re.search(r"\bif\s+I\s+(were|had|would)\b", text, re.IGNORECASE)
        or re.search(r"\bwould\s+\w+\b", text, re.IGNORECASE)
    )


def has_passive(text: str) -> bool:
    return bool(re.search(r"\b(was|were|is|are|been)\s+\w+ed\s+by\b", text, re.IGNORECASE))


def estimate_cefr(transcript: list[str]) -> dict:
    full = " ".join(transcript)
    sentences = re.split(r"(?<=[.!?])\s+", full)
    sentences = [s for s in sentences if s.strip()]

    avg_length = sum(len(s.split()) for s in sentences) / max(len(sentences), 1)
    avg_clauses = sum(count_clauses(s) for s in sentences) / max(len(sentences), 1)

    features = []
    score = 0

    if avg_length >= 5:
        score += 1
        features.append("avg sentence length >= 5")
    if avg_length >= 8:
        score += 1
        features.append("avg sentence length >= 8")
    if avg_length >= 12:
        score += 1
        features.append("avg sentence length >= 12")

    if avg_clauses >= 1.4:
        score += 1
        features.append("subordinate clauses present")

    if re.search(r"\b\w+ed\b", full):
        score += 1
        features.append("past simple in use")

    if has_present_perfect(full):
        score += 2
        features.append("present perfect attempted")

    if has_conditional(full):
        score += 2
        features.append("conditional / hypothetical attempted")

    if has_passive(full):
        score += 1
        features.append("passive voice in use")

    # Map score to CEFR. Buckets must mirror
    # apps/web/lib/tutor/cefrEstimator.ts exactly:
    #   0-2 A1, 3-4 A2, 5-6 B1, 7-8 B2, 9 C1, 10 C2.
    if score >= 10:
        cefr = "C2"
    elif score >= 9:
        cefr = "C1"
    elif score >= 7:
        cefr = "B2"
    elif score >= 5:
        cefr = "B1"
    elif score >= 3:
        cefr = "A2"
    else:
        cefr = "A1"

    return {
        "cefr_estimate": cefr,
        "score": score,
        "confidence": min(0.5 + 0.07 * score, 0.95),
        "observed_features": features,
        "first_chapter_recommendation": (
            "sherlock-bohemia"
            if cefr in {"B1", "B2", "C1", "C2"}
            else "alice-wonderland"
            if cefr == "A2"
            else "pride-and-prejudice"
        ),
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--transcript", type=Path, required=True)
    args = parser.parse_args(argv)

    data = json.loads(args.transcript.read_text(encoding="utf-8"))
    if isinstance(data, dict):
        turns = data.get("user_turns", [])
    else:
        turns = data
    print(json.dumps(estimate_cefr(turns), indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
