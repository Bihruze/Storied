/**
 * A Scandal in Bohemia — Chapter 1, multiple CEFR adaptations.
 *
 * The B1 variant is the default. A2 and B2 are alternative renderings produced
 * by the Storied adaptive-rewriter (in production, generated on-demand by the
 * Hermes Skill via templates/adaptive-rewrite.txt; here, hand-curated to make
 * the rewriter behavior visible in the live demo without a backend call).
 *
 * The shape of each variant is identical: paragraphs with inline gloss/phrasal
 * markers, plus the chapter-wide decision point.
 */

import type { Paragraph } from "@/components/reading/ChapterContent";
import type { DecisionOption } from "@/components/reading/DecisionPoint";
import type { CefrLevel } from "@/lib/tutor/transferErrors";

const CHAPTER_ID = "sherlock-bohemia:1";

export const chapter1Meta = {
  id: CHAPTER_ID,
  bookId: "sherlock-bohemia",
  number: 3, // Within the Sherlock Holmes anthology, "A Scandal" is chapter 3
  title: "A Scandal in Bohemia",
  author: "Sir Arthur Conan Doyle",
  readMinutes: 12,
  complexity: "Intermediate",
  cefr: "B1",
};

export const chapter1Paragraphs: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "To Sherlock Holmes she is always THE woman. I have seldom heard him mention her under any other name. In his eyes she eclipses and predominates the whole of her sex. It was not that he felt any emotion akin to love for Irene Adler. All emotions, and that one particularly, were abhorrent to his cold, precise but admirably balanced mind.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: "He was still, as ever, deeply attracted by the " },
      {
        type: "gloss",
        id: `${CHAPTER_ID}:investigation`,
        word: "investigation",
        ipa: "/ɪnˌvɛstɪˈɡeɪʃən/",
        pos: "noun",
        translation: "soruşturma",
        example: "The investigation lasted three weeks.",
      },
      {
        type: "text",
        text:
          " of crime, and occupied his immense faculties and extraordinary powers of observation in following out those clues, and clearing up those mysteries which had been abandoned as hopeless by the official police.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "From time to time I heard some vague account of his doings: of his summons to Odessa, of his clearing up of the singular tragedy at Trincomalee, and finally of the mission which he had accomplished so delicately for the reigning family of Holland. One night—it was on the twentieth of March, 1888—I was returning from a journey to a patient when my way led me through Baker Street. As I passed the well-remembered door, I was seized with a keen desire to see Holmes again, and to know how he was employing his extraordinary powers. His rooms were brilliantly lit, and, even as I looked up, I saw his tall, spare figure pass twice in a dark silhouette against the blind. He was pacing the room swiftly, eagerly, with his head sunk upon his chest and his hands clasped behind him. To me, who knew his every mood and habit, his attitude told its own story. He was at work again. He had risen out of his drug-created dreams and was hot upon the scent of some new problem. I rang the bell and was shown up to the chamber which had formerly been in part my own.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "His manner was not effusive. It seldom was; but he was glad, I think, to see me. With hardly a word spoken, but with a kindly eye, he waved me to an armchair, threw across his case of cigars, and indicated a spirit case in the corner. Then he stood before the fire and looked me over in his ",
      },
      {
        type: "gloss",
        id: `${CHAPTER_ID}:singular`,
        word: "singular",
        ipa: "/ˈsɪŋɡjələr/",
        pos: "adjective",
        translation: "olağandışı, tekil",
        example: "He was a man of singular habits.",
      },
      {
        type: "text",
        text:
          ' introspective fashion. "Wedlock suits you," he remarked. "I think, Watson, that you have put on seven and a half pounds since I saw you."',
      },
    ],
  },
  {
    segments: [{ type: "text", text: '"Seven!" I answered.' }],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"Indeed, I should have thought a little more. Just a trifle more, I fancy, Watson. And in practice again, I observe. You did not tell me that you intended to go into harness."',
      },
    ],
  },
  {
    segments: [{ type: "text", text: '"Then, how do you know?"' }],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"I see it, I deduce it. How do I know that you have been getting yourself very wet lately, and that you have a most clumsy and careless servant girl?"',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'He chuckled to himself and rubbed his long, nervous hands together. "It is simplicity itself," said he; "my eyes tell me that on the inside of your left shoe, just where the firelight strikes it, the leather is scored by six almost parallel cuts. Obviously they have been caused by someone who has very carelessly scraped round the edges of the sole in order to remove crusted mud from the ',
      },
      {
        type: "gloss",
        id: `${CHAPTER_ID}:pavement`,
        word: "pavement",
        ipa: "/ˈpeɪvmənt/",
        pos: "noun",
        translation: "kaldırım",
        example: "He stepped onto the pavement.",
      },
      {
        type: "text",
        text:
          '. Hence, you see, my double deduction that you had been out in vile weather, and that you had a particularly malignant boot-slitting specimen of the London slavey."',
      },
    ],
    trailingGloss: {
      verb: "rubbed his hands together",
      gloss: "ellerini birbirine sürttü (dramatik düşünme jesti)",
    },
  },
];

export const chapter1Decision: {
  question: string;
  options: DecisionOption[];
} = {
  question: "What will you do next, Watson?",
  options: [
    { id: "follow", icon: "Footprints", label: "Follow the carriage" },
    { id: "wait", icon: "Hourglass", label: "Wait for the visitor" },
    { id: "enter", icon: "DoorOpen", label: "Enter the inner room" },
  ],
};

export const chapter1Character = {
  name: "Sherlock Holmes",
  role: "Consulting Detective",
  quote: "You see, but you do not observe. The distinction is clear.",
  portraitSrc: "", // injected from fixtures.images.sherlockPortrait
  voicePreference: "male-uk" as const,
};

export const chapter1Scene = {
  caption: "Baker Street, 1888",
  imageSrc: "", // injected from fixtures.images.bakerStreetFog
};

export const chapter1TutorCorrection = {
  character: "Sherlock",
  snippet: "Did you mean — ‘the carriage waited at the door’?",
  explanation:
    "In your last reply you said ‘carriage waited at door.’ English is fond of definite articles where Turkish leaves them out. Try once more, with ‘the.’",
};

// ---------------------------------------------------------------------------
// A2 adaptation
// ---------------------------------------------------------------------------
// Avg sentence length 7-10 words. Simple Present + Simple Past + basic Future.
// First-2000 BNC vocab. Subordination depth 1-2. Dialogue lines kept close to
// Doyle's voice; narration aggressively simplified.

export const chapter1ParagraphsA2: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "For Sherlock Holmes, she is always THE woman. He almost never says her name. To him, she is more important than any other woman. He does not love Irene Adler. He does not love anyone. Love is foreign to his cold, careful mind.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: "He still loves the " },
      {
        type: "gloss",
        id: `${CHAPTER_ID}:investigation`,
        word: "investigation",
        ipa: "/ɪnˌvɛstɪˈɡeɪʃən/",
        pos: "noun",
        translation: "soruşturma",
        example: "The investigation lasted three weeks.",
      },
      {
        type: "text",
        text:
          " of crime. He uses his great mind to follow clues and solve mysteries. The official police often give up, but he does not.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "Sometimes I heard small stories about him: that he went to Odessa for a famous murder, that he solved a strange tragedy at Trincomalee, and that he helped the royal family of Holland. One night in March 1888, I was walking home from a patient. My way passed through Baker Street. I saw the well-known door and felt I must visit Holmes. I rang the bell. A servant took me upstairs.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "His welcome was quiet. It usually was. But I felt he was happy to see me. He pointed to a chair. He gave me a cigar. He stood by the fire and looked at me in his ",
      },
      {
        type: "gloss",
        id: `${CHAPTER_ID}:singular`,
        word: "singular",
        ipa: "/ˈsɪŋɡjələr/",
        pos: "adjective",
        translation: "olağandışı, tekil",
        example: "He was a man of singular habits.",
      },
      {
        type: "text",
        text:
          ' careful way. "Marriage suits you," he said. "You have put on seven and a half pounds since we last met, Watson."',
      },
    ],
  },
  {
    segments: [{ type: "text", text: '"Seven!" I said.' }],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"A little more, I think. And you are a doctor again. You did not tell me, but I see it."',
      },
    ],
  },
  {
    segments: [{ type: "text", text: '"How do you know?"' }],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"I see, and I deduce. I also know you have been outside in the rain, and that your servant girl is not careful."',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'He laughed quietly and rubbed his hands together. "It is simple," he said. "Look at your left shoe. There are six small cuts on the leather. Someone scraped mud off the shoe. They were not careful. So I see two things: you walked in bad weather, and your servant is rough on shoes from the ',
      },
      {
        type: "gloss",
        id: `${CHAPTER_ID}:pavement`,
        word: "pavement",
        ipa: "/ˈpeɪvmənt/",
        pos: "noun",
        translation: "kaldırım",
        example: "He stepped onto the pavement.",
      },
      { type: "text", text: '."' },
    ],
    trailingGloss: {
      verb: "rubbed his hands together",
      gloss: "ellerini birbirine sürttü (dramatik düşünme jesti)",
    },
  },
];

// ---------------------------------------------------------------------------
// B2 adaptation — closer to original Doyle, with selective vocabulary support
// ---------------------------------------------------------------------------
// Avg sentence length 13-18 words. Conditionals and reported speech licensed.
// First-5000 BNC + topical specialty. Subordination depth 2-3.

export const chapter1ParagraphsB2: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "To Sherlock Holmes she is always THE woman. I have seldom heard him mention her under any other name. In his eyes she eclipses and predominates the whole of her sex. It was not that he felt any emotion akin to love for Irene Adler. All emotions, and that one particularly, were ",
      },
      {
        type: "gloss",
        id: `${CHAPTER_ID}:abhorrent`,
        word: "abhorrent",
        ipa: "/əbˈhɒrənt/",
        pos: "adjective",
        translation: "iğrenç, nefret edilen",
        example: "All emotions were abhorrent to his cold mind.",
      },
      {
        type: "text",
        text: " to his cold, precise but admirably balanced mind.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "He was still, as ever, deeply attracted by the investigation of crime, and occupied his immense faculties and extraordinary powers of observation in following out those clues, and clearing up those mysteries which had been abandoned as hopeless by the official police.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "From time to time I heard some vague account of his doings: of his summons to Odessa in the case of the Trepoff murder, of his clearing up of the singular tragedy of the Atkinson brothers at Trincomalee, and finally of the mission which he had accomplished so delicately and successfully for the reigning family of Holland. One night—it was on the twentieth of March, 1888—I was returning from a journey to a patient when my way led me through Baker Street. As I passed the well-remembered door, I was seized with a keen desire to see Holmes again, and to know how he was employing his extraordinary powers. His rooms were brilliantly lit, and even as I looked up I saw his tall, spare figure pass twice in a dark silhouette against the blind, pacing the room swiftly with his head sunk upon his chest and his hands clasped behind him.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "His manner was not ",
      },
      {
        type: "gloss",
        id: `${CHAPTER_ID}:effusive`,
        word: "effusive",
        ipa: "/ɪˈfjuːsɪv/",
        pos: "adjective",
        translation: "taşkın, coşkulu",
        example: "His manner was not effusive.",
      },
      {
        type: "text",
        text:
          '. It seldom was; but he was glad, I think, to see me. With hardly a word spoken, but with a kindly eye, he waved me to an armchair, threw across his case of cigars, and indicated a spirit case and a gasogene in the corner. Then he stood before the fire and looked me over in his singular introspective fashion. "Wedlock suits you," he remarked. "I think, Watson, that you have put on seven and a half pounds since I saw you."',
      },
    ],
  },
  {
    segments: [{ type: "text", text: '"Seven!" I answered.' }],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"Indeed, I should have thought a little more. Just a trifle more, I fancy, Watson. And in practice again, I observe. You did not tell me that you intended to go into harness."',
      },
    ],
  },
  {
    segments: [{ type: "text", text: '"Then, how do you know?"' }],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"I see it, I deduce it. How do I know that you have been getting yourself very wet lately, and that you have a most clumsy and careless servant girl?"',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'He chuckled to himself and rubbed his long, nervous hands together. "It is simplicity itself," said he. "My eyes tell me that on the inside of your left shoe, just where the firelight strikes it, the leather is scored by six almost parallel cuts. Obviously they have been caused by someone who has very carelessly scraped round the edges of the sole in order to remove crusted mud from the pavement. Hence, you see, my double deduction that you had been out in vile weather, and that you had a particularly ',
      },
      {
        type: "gloss",
        id: `${CHAPTER_ID}:malignant`,
        word: "malignant",
        ipa: "/məˈlɪɡnənt/",
        pos: "adjective",
        translation: "kötücül, zararlı",
        example: "A particularly malignant boot-slitting servant.",
      },
      {
        type: "text",
        text: ' boot-slitting specimen of the London slavey."',
      },
    ],
  },
];

export const chapter1ParagraphsByLevel: Record<CefrLevel, Paragraph[]> = {
  A1: chapter1ParagraphsA2,
  A2: chapter1ParagraphsA2,
  B1: chapter1Paragraphs,
  B2: chapter1ParagraphsB2,
  C1: chapter1ParagraphsB2,
  C2: chapter1ParagraphsB2,
};

export function getChapter1Paragraphs(cefr: CefrLevel): Paragraph[] {
  return chapter1ParagraphsByLevel[cefr] ?? chapter1Paragraphs;
}
