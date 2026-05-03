import { test, expect } from "@playwright/test";

/**
 * Smoke check: the tutor-shadow endpoint detects the canonical
 * Turkish-L1 article-omission pattern and returns Sherlock's
 * in-character correction. Confirms the whole agent pipeline
 * (route handler → server detector → character template) is live.
 */
test("tutor-shadow detects tr-art-02 on the canonical example", async ({ request }) => {
  const res = await request.post("/api/agent/tutor-shadow", {
    data: {
      l1: "tr",
      utterance: "Carriage waited at door.",
      sceneContext: "sherlock-bohemia:1",
    },
  });
  expect(res.ok()).toBe(true);

  const body = await res.json();
  expect(Array.isArray(body.errors)).toBe(true);
  expect(body.errors.length).toBeGreaterThan(0);

  const top = body.errors[0];
  expect(top.id).toBe("tr-art-02");
  expect(typeof top.correct).toBe("string");
  expect(top.correct.toLowerCase()).toContain("the");

  expect(body.inCharacterCorrection).toBeTruthy();
  expect(body.inCharacterCorrection.character).toBe("Sherlock");
});

/**
 * Smoke check: ES detector also fires on the simple-past-with-today pattern,
 * proving the multi-L1 dispatch in transfer_error_detector.py works end-to-end.
 */
test("tutor-shadow detects es-aspect-01 with the today adverbial", async ({ request }) => {
  const res = await request.post("/api/agent/tutor-shadow", {
    data: {
      l1: "es",
      utterance: "I went to the gym today.",
      sceneContext: "sherlock-bohemia:1",
    },
  });
  expect(res.ok()).toBe(true);

  const body = await res.json();
  expect(body.errors.some((e: { id: string }) => e.id === "es-aspect-01")).toBe(true);
});
