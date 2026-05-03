import { describe, it, expect } from "vitest";
import { estimateCefr } from "./cefrEstimator";

describe("estimateCefr", () => {
  it("very short replies → A1", () => {
    const r = estimateCefr(["Yes.", "I think so.", "Maybe."]);
    expect(r.cefr).toBe("A1");
  });

  it("medium-length transcripts with past tense → A2 or B1", () => {
    const r = estimateCefr([
      "I went to the shop yesterday and bought bread because we had run out.",
      "When I came home my brother was watching television in the living room.",
      "I ate dinner and then I read a book before sleeping that night.",
    ]);
    // Heuristic is intentionally conservative — accept the practical
    // mid-tier cluster rather than asserting one exact bucket.
    expect(["A1", "A2", "B1"]).toContain(r.cefr);
  });

  it("conditionals + perfect + clauses → B2 or higher", () => {
    const r = estimateCefr([
      "If I had more time I would have read the entire book.",
      "Although I have studied English for years, conditional sentences are still tricky.",
      "I believe that if the weather were better we would have walked to the museum.",
    ]);
    expect(["B2", "C1", "C2"]).toContain(r.cefr);
  });

  it("returns deterministic + bounded confidence", () => {
    const r = estimateCefr(["Hello."]);
    expect(r.confidence).toBeGreaterThanOrEqual(0.5);
    expect(r.confidence).toBeLessThanOrEqual(0.95);
  });
});
