/**
 * SuperMemo 2 spaced repetition algorithm.
 *
 * Reference: https://en.wikipedia.org/wiki/SuperMemo
 *
 * quality = 0..5 (0 = blackout, 5 = perfect recall)
 *  0,1,2 → reset repetition counter, see again tomorrow
 *  3,4,5 → advance interval based on easiness factor
 *
 * State derivation:
 *  - new          → first encounter, never reviewed
 *  - learning     → reviewed but interval < 7 days
 *  - familiar     → interval 7..30 days
 *  - mastered     → interval > 30 days, last review quality >= 4
 *  - struggling   → quality < 3 within last 2 reviews
 */

export interface Sm2Card {
  easiness: number;
  repetition: number;
  intervalDays: number;
  dueAt: number;
  state: "new" | "learning" | "familiar" | "mastered" | "struggling";
}

export interface Sm2Update {
  easiness: number;
  repetition: number;
  intervalDays: number;
  dueAt: number;
  state: Sm2Card["state"];
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function sm2Update(card: Sm2Card, quality: 0 | 1 | 2 | 3 | 4 | 5): Sm2Update {
  let repetition: number;
  let intervalDays: number;

  if (quality < 3) {
    repetition = 0;
    intervalDays = 1;
  } else {
    if (card.repetition === 0) {
      intervalDays = 1;
    } else if (card.repetition === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(card.intervalDays * card.easiness);
    }
    repetition = card.repetition + 1;
  }

  const easiness = Math.max(
    1.3,
    card.easiness + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
  );

  let state: Sm2Card["state"];
  if (quality < 3) {
    state = "struggling";
  } else if (intervalDays >= 30 && quality >= 4) {
    state = "mastered";
  } else if (intervalDays >= 7) {
    state = "familiar";
  } else {
    state = "learning";
  }

  const dueAt = Date.now() + intervalDays * DAY_MS;

  return { easiness, repetition, intervalDays, dueAt, state };
}

export function qualityFromResponse(
  response: "still-learning" | "almost" | "got-it"
): 0 | 1 | 2 | 3 | 4 | 5 {
  switch (response) {
    case "still-learning":
      return 1;
    case "almost":
      return 3;
    case "got-it":
      return 5;
  }
}
