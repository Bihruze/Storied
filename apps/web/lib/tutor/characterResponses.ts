/**
 * Narrative-voice replies a character gives back to the learner during chat.
 *
 * Server-side `handleCharacterReply` calls Kimi when a key is configured to
 * produce a real in-character continuation. Without a key, the templates
 * below provide a credible mock that varies by turn so the conversation
 * doesn't loop on identical lines.
 */

const SHERLOCK_TURNS = [
  "Indeed. And what else did you notice?",
  "Tell me everything — every detail. The smallest thing is often decisive.",
  "Curious. So the visitor was, in your view...",
  "Capital, Watson. Now follow the thread further.",
  "Hmm. Your reasoning has merit. Go on.",
  "And the consequence of that, you suppose?",
  "Excellent. The world is full of obvious things which nobody by any chance ever observes.",
];

const ELIZABETH_TURNS = [
  "I dare say you are not far wrong.",
  "It is a truth, sir, that one cannot always know the heart from the manner.",
  "Your account is droll. Pray continue — I am very entertained.",
  "And what would your own resolution be, if I may ask?",
  "I confess myself surprised. Speak on.",
  "We shall see whether your judgement holds when you meet the gentleman in person.",
];

const NICK_TURNS = [
  "I let you finish before I answered. The night had that habit of pausing.",
  "And what made you think so?",
  "Strange — that's how it began for me too. The lights, the music…",
  "I almost said the same thing. Tell me what you saw next.",
  "There is something to be said for that. The bay was so still that night.",
];

const ALICE_TURNS = [
  "Curiouser! And then what happened?",
  "Oh dear. I never thought of it that way.",
  "Tell me more — I am very fond of stories that begin oddly.",
  "How peculiar. Did you notice anything strange about the room?",
  "I should have thought as much. What did you do next?",
];

const TURNS_BY_CHARACTER: Record<string, string[]> = {
  "sherlock-holmes": SHERLOCK_TURNS,
  "elizabeth-bennet": ELIZABETH_TURNS,
  "nick-carraway": NICK_TURNS,
  alice: ALICE_TURNS,
};

const FALLBACK = ["I see. Go on.", "Tell me more.", "Curious. Continue."];

export function generateNarrativeReply(
  characterId: string,
  turnIndex: number,
): string {
  const list = TURNS_BY_CHARACTER[characterId] ?? FALLBACK;
  return list[turnIndex % list.length];
}
