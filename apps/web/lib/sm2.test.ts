import { describe, it, expect } from "vitest";
import { sm2Update, qualityFromResponse, type Sm2Card } from "./sm2";

const baseCard = (over: Partial<Sm2Card> = {}): Sm2Card => ({
  easiness: 2.5,
  repetition: 0,
  intervalDays: 0,
  dueAt: 0,
  state: "new",
  ...over,
});

describe("sm2Update", () => {
  it("first successful review (q=5) advances to repetition 1, interval 1", () => {
    const next = sm2Update(baseCard(), 5);
    expect(next.repetition).toBe(1);
    expect(next.intervalDays).toBe(1);
    // EF rises slightly from 2.5 (q=5 yields +0.1)
    expect(next.easiness).toBeCloseTo(2.6, 1);
  });

  it("second successful review (q=4) extends interval to 6 days", () => {
    const next = sm2Update(baseCard({ repetition: 1, intervalDays: 1 }), 4);
    expect(next.repetition).toBe(2);
    expect(next.intervalDays).toBe(6);
    expect(next.state).toBe("learning");
  });

  it("interval >= 30 days at q>=4 marks the card mastered", () => {
    const next = sm2Update(
      baseCard({ repetition: 5, intervalDays: 60, easiness: 2.5 }),
      5,
    );
    expect(next.intervalDays).toBeGreaterThanOrEqual(30);
    expect(next.state).toBe("mastered");
  });

  it("q<3 resets the repetition counter and marks struggling", () => {
    const next = sm2Update(
      baseCard({ repetition: 3, intervalDays: 14, easiness: 2.5 }),
      1,
    );
    expect(next.repetition).toBe(0);
    expect(next.intervalDays).toBe(1);
    expect(next.state).toBe("struggling");
  });

  it("easiness floors at 1.3 even after repeated bad answers", () => {
    let card = baseCard({ easiness: 1.5 });
    for (let i = 0; i < 5; i++) {
      const next = sm2Update(card, 0);
      card = { ...card, ...next };
    }
    expect(card.easiness).toBeGreaterThanOrEqual(1.3);
  });
});

describe("qualityFromResponse", () => {
  it("maps still-learning to 1, almost to 3, got-it to 5", () => {
    expect(qualityFromResponse("still-learning")).toBe(1);
    expect(qualityFromResponse("almost")).toBe(3);
    expect(qualityFromResponse("got-it")).toBe(5);
  });
});
