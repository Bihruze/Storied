/**
 * The Adventures of Sherlock Holmes — multi-chapter content.
 *
 * The story "A Scandal in Bohemia" is split into four reading sections.
 * Each section ships with hand-curated A2 / B1 / B2 adaptations (the
 * adaptive-rewriter target shape) and a decision point. The character and
 * scene panels are shared across the story.
 *
 * In production the rewriter generates these per-CEFR; here we pre-author
 * them so the architecture is fully demonstrated without backend.
 */

import type { Paragraph } from "@/components/reading/ChapterContent";
import type { DecisionOption } from "@/components/reading/DecisionPoint";
import type { CefrLevel } from "@/lib/tutor/transferErrors";
import {
  chapter1Character as sherlockCharacter,
  chapter1Scene as bakerStreetScene,
  chapter1ParagraphsByLevel as scandalParagraphsByLevel,
  chapter1Decision as scandalDecision,
  chapter1ParagraphsB2,
} from "./chapter-1";

const STORY_PREFIX = "sherlock-bohemia";

export interface ChapterMeta {
  id: string;
  bookId: string;
  number: number;
  title: string;
  author: string;
  readMinutes: number;
  complexity: string;
  status: "available" | "locked" | "preview";
}

export interface ChapterData {
  meta: ChapterMeta;
  paragraphsByLevel: Record<CefrLevel, Paragraph[]>;
  decision: { question: string; options: DecisionOption[] };
}

// ---------- Chapter 1 — "The King's Arrival" ---------------------------

const ch1Id = `${STORY_PREFIX}:1`;

const ch1ParagraphsB1: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "Sherlock looked at his watch. \"It is a quarter to eight,\" he said. \"Our visitor will be here at any moment. Watson, you must stay. I may need your help.\"",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "Holmes had received a card that morning. The card had no name on it, but the paper was thick and expensive. The writer wanted to meet at exactly eight o'clock. He would not say his real name. He wanted to wear a ",
      },
      {
        type: "gloss",
        id: `${ch1Id}:mask`,
        word: "mask",
        ipa: "/mɑːsk/",
        pos: "noun",
        translation: "maske",
        example: "He hid his face behind a mask.",
      },
      { type: "text", text: "." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"A man who hides his face must hide his story," Holmes had said. "The case will be interesting."',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "At eight o'clock there was the sound of a heavy carriage outside our window. Then heavy steps came up the stairs. The door opened.",
      },
    ],
    trailingGloss: {
      verb: "came up",
      gloss: "yukarı çıktı (phrasal verb: yön + hareket)",
    },
  },
  {
    segments: [
      {
        type: "text",
        text:
          "A tall man entered the room. He was over six feet high and wore a long blue coat. A black mask covered the upper half of his face. His chest was wide and his shoulders were strong.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"You had my note?" he said, in a deep voice with a heavy German ',
      },
      {
        type: "gloss",
        id: `${ch1Id}:accent`,
        word: "accent",
        ipa: "/ˈæksənt/",
        pos: "noun",
        translation: "aksan, vurgu",
        example: "She spoke English with a French accent.",
      },
      {
        type: "text",
        text:
          '. "I told you I would come. You can call me Count von Kramm — that is not my real name."',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"I am Mr Holmes," said my friend. "Please sit down. This is my friend, Doctor Watson. Whom do I have the pleasure of speaking to?"',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"You may call me Count von Kramm — a Bohemian gentleman. The affair that brings me here is so ',
      },
      {
        type: "gloss",
        id: `${ch1Id}:delicate`,
        word: "delicate",
        ipa: "/ˈdelɪkət/",
        pos: "adjective",
        translation: "hassas, kırılgan",
        example: "It was a delicate matter, not for ordinary ears.",
      },
      {
        type: "text",
        text:
          ' that I cannot say my true name. If I cannot trust your friend, I would rather speak with you alone."',
      },
    ],
  },
];

const ch1ParagraphsA2: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "Sherlock looked at his watch. \"It is almost eight o'clock,\" he said. \"Our visitor will come soon. Watson, please stay. I may need help.\"",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: "Holmes got a card that morning. The card had no name. The paper was thick. The writer wanted to meet at eight. He would not say his name. He wanted to wear a " },
      {
        type: "gloss",
        id: `${ch1Id}:mask`,
        word: "mask",
        ipa: "/mɑːsk/",
        pos: "noun",
        translation: "maske",
        example: "He hid his face behind a mask.",
      },
      { type: "text", text: "." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"A man who hides his face hides his story," Holmes said. "This case is interesting."',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "At eight o'clock we heard a heavy carriage outside. Then we heard steps on the stairs. The door opened.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "A tall man came in. He was very tall. He wore a long blue coat. A black mask covered half of his face. He looked strong.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: '"You got my note?" he said, in a deep voice with a German ' },
      {
        type: "gloss",
        id: `${ch1Id}:accent`,
        word: "accent",
        ipa: "/ˈæksənt/",
        pos: "noun",
        translation: "aksan",
        example: "She spoke with a French accent.",
      },
      { type: "text", text: '. "I came as I said. Call me Count von Kramm. That is not my real name."' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"I am Mr Holmes," my friend said. "Please sit down. This is my friend, Doctor Watson. Who are you?"',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: '"Call me Count von Kramm. The matter is very ' },
      {
        type: "gloss",
        id: `${ch1Id}:delicate`,
        word: "delicate",
        ipa: "/ˈdelɪkət/",
        pos: "adjective",
        translation: "hassas",
        example: "It was a delicate matter.",
      },
      { type: "text", text: '. I cannot say my real name. If I cannot trust your friend, I would prefer to speak alone."' },
    ],
  },
];

const ch1Decision = {
  question: "Watson, what should you do?",
  options: [
    { id: "stay", icon: "Footprints", label: "Stay with Holmes" } as DecisionOption,
    { id: "leave", icon: "DoorOpen", label: "Leave the room" } as DecisionOption,
    { id: "object", icon: "Hourglass", label: "Refuse and object" } as DecisionOption,
  ],
};

// ---------- Chapter 2 — "A Delicate Mission" ---------------------------

const ch2Id = `${STORY_PREFIX}:2`;

const ch2ParagraphsB1: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          'I stood up to leave the room. Holmes caught my arm. "Watson stays, or no one stays," he said firmly. "What you say to me, you may say to him."',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'The Count was quiet for a moment. Then he raised his shoulders. "Very well. But you must promise me complete ',
      },
      {
        type: "gloss",
        id: `${ch2Id}:secrecy`,
        word: "secrecy",
        ipa: "/ˈsiːkrəsi/",
        pos: "noun",
        translation: "gizlilik",
        example: "The mission required absolute secrecy.",
      },
      { type: "text", text: ' for two years. Until then, you must speak of it to no one."' },
    ],
    trailingGloss: {
      verb: "speak of",
      gloss: "bahsetmek (phrasal verb)",
    },
  },
  {
    segments: [
      { type: "text", text: '"I promise," said Holmes.' },
    ],
  },
  {
    segments: [
      { type: "text", text: '"And I," said I.' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"Then this is the matter," said the Count. "I am Wilhelm Gottsreich Sigismond von Ormstein, Grand Duke of Cassel-Felstein and the future King of Bohemia."',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: '"Yes, your ' },
      {
        type: "gloss",
        id: `${ch2Id}:majesty`,
        word: "Majesty",
        ipa: "/ˈmædʒəsti/",
        pos: "noun",
        translation: "Majeste (kraliyet hitabı)",
        example: "Yes, your Majesty.",
      },
      {
        type: "text",
        text:
          '," said Holmes calmly. "I knew it from the moment you entered. The royal mark on your handkerchief, the way you held your shoulders, the carriage outside. All these things spoke of a king."',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'The Count took off his mask and threw it on the floor. He stood there in his royal blue coat, his face pale and worried.',
      },
    ],
    trailingGloss: { verb: "took off", gloss: "çıkardı (phrasal verb)" },
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"Six years ago, in Warsaw, I met a young woman called Irene Adler. She was a singer at the opera. Beautiful, clever, and not a woman who frightens easily. We were in love for a short time. She has letters from me, and a photograph."',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"Now I am to marry the daughter of the King of Scandinavia. The wedding is in three weeks. If she or her father see this photograph, the wedding will not happen. The ',
      },
      {
        type: "gloss",
        id: `${ch2Id}:scandal`,
        word: "scandal",
        ipa: "/ˈskændəl/",
        pos: "noun",
        translation: "skandal",
        example: "A scandal would end my marriage.",
      },
      { type: "text", text: ' will end my marriage and shame my country."' },
    ],
  },
];

const ch2ParagraphsA2: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          'I stood up to leave. Holmes took my arm. "Watson stays, or no one stays," he said. "You can say everything in front of him."',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'The Count was quiet. Then he said: "Very well. But you must promise total ' },
      {
        type: "gloss",
        id: `${ch2Id}:secrecy`,
        word: "secrecy",
        ipa: "/ˈsiːkrəsi/",
        pos: "noun",
        translation: "gizlilik",
        example: "The mission needed total secrecy.",
      },
      { type: "text", text: ' for two years. You cannot tell anyone."' },
    ],
  },
  {
    segments: [{ type: "text", text: '"I promise," said Holmes.' }],
  },
  {
    segments: [{ type: "text", text: '"And I," said I.' }],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"Then this is the problem," said the Count. "I am Wilhelm von Ormstein, the future King of Bohemia."',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: '"Yes, your ' },
      {
        type: "gloss",
        id: `${ch2Id}:majesty`,
        word: "Majesty",
        ipa: "/ˈmædʒəsti/",
        pos: "noun",
        translation: "Majeste",
        example: "Yes, your Majesty.",
      },
      { type: "text", text: '," said Holmes calmly. "I knew when you came in. The mark on your cloth, the way you stood, the carriage. All these things told me you are a king."' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'The Count took off his mask. He looked pale and worried.',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"Six years ago, in Warsaw, I met Irene Adler. She was a singer. Beautiful and clever. We were in love for a short time. She has my letters and one photograph."',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: '"Now I am going to marry the daughter of the King of Scandinavia. The wedding is in three weeks. If they see this photograph, there will be a ' },
      {
        type: "gloss",
        id: `${ch2Id}:scandal`,
        word: "scandal",
        ipa: "/ˈskændəl/",
        pos: "noun",
        translation: "skandal",
        example: "A scandal will end my marriage.",
      },
      { type: "text", text: '. My marriage will end. My country will be ashamed."' },
    ],
  },
];

const ch2Decision = {
  question: "How should Holmes proceed?",
  options: [
    { id: "investigate", icon: "Footprints", label: "Visit Briony Lodge tonight" } as DecisionOption,
    { id: "consider", icon: "Hourglass", label: "Take a day to think" } as DecisionOption,
    { id: "decline", icon: "DoorOpen", label: "Refuse the case" } as DecisionOption,
  ],
};

// ---------- Build the lookup ------------------------------------------

const ch1: ChapterData = {
  meta: {
    id: ch1Id,
    bookId: STORY_PREFIX,
    number: 1,
    title: "The King's Arrival",
    author: "Sir Arthur Conan Doyle",
    readMinutes: 6,
    complexity: "Intermediate",
    status: "available",
  },
  paragraphsByLevel: {
    A1: ch1ParagraphsA2,
    A2: ch1ParagraphsA2,
    B1: ch1ParagraphsB1,
    // B2 ships an authored variant — Doyle's Victorian register with gloss
    // markers on archaic vocabulary. C1/C2 ride on the same B2 array until
    // higher-register variants land.
    B2: chapter1ParagraphsB2,
    C1: chapter1ParagraphsB2,
    C2: chapter1ParagraphsB2,
  },
  decision: ch1Decision,
};

const ch2: ChapterData = {
  meta: {
    id: ch2Id,
    bookId: STORY_PREFIX,
    number: 2,
    title: "A Delicate Mission",
    author: "Sir Arthur Conan Doyle",
    readMinutes: 7,
    complexity: "Intermediate",
    status: "available",
  },
  paragraphsByLevel: {
    A1: ch2ParagraphsA2,
    A2: ch2ParagraphsA2,
    B1: ch2ParagraphsB1,
    B2: ch2ParagraphsB1,
    C1: ch2ParagraphsB1,
    C2: ch2ParagraphsB1,
  },
  decision: ch2Decision,
};

const ch3: ChapterData = {
  meta: {
    id: `${STORY_PREFIX}:3`,
    bookId: STORY_PREFIX,
    number: 3,
    title: "A Scandal in Bohemia",
    author: "Sir Arthur Conan Doyle",
    readMinutes: 12,
    complexity: "Intermediate",
    status: "available",
  },
  paragraphsByLevel: scandalParagraphsByLevel,
  decision: scandalDecision,
};

// ---------- Chapter 4 — "The Final Deduction" --------------------------

const ch4Id = `${STORY_PREFIX}:4`;

const ch4ParagraphsB1: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "The next morning Holmes had a plan. He dressed himself as an old, kind clergyman and walked toward Briony Lodge. I followed at a distance, with a smoke rocket in my coat pocket. \"When the window opens,\" he had told me, \"throw the rocket inside, then call out 'Fire!'\"",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: "Outside Miss Adler's house, two men were arguing in the street. A " },
      {
        type: "gloss",
        id: `${ch4Id}:scuffle`,
        word: "scuffle",
        ipa: "/ˈskʌfəl/",
        pos: "noun",
        translation: "kavga, itiş kakış",
        example: "A short scuffle broke out in the street.",
      },
      { type: "text", text: " began. Holmes — in his clergyman costume — rushed in to stop the fight. He fell to the ground, his face suddenly red. The men ran away. A small crowd gathered. Miss Adler herself appeared at her door, looking worried." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"He is hurt!" the people cried. "He must be carried inside."',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'They lifted Holmes and brought him into Briony Lodge. Miss Adler led them to her ' },
      {
        type: "gloss",
        id: `${ch4Id}:drawing-room`,
        word: "drawing-room",
        ipa: "/ˈdrɔːɪŋ ruːm/",
        pos: "noun",
        translation: "salon, oturma odası",
        example: "He laid the photograph in the drawing-room.",
      },
      { type: "text", text: ". Holmes lay on the sofa. \"Open the window. He needs air.\" Miss Adler went to the window herself and opened it wide." },
    ],
    trailingGloss: { verb: "lifted up", gloss: "kaldırdı (phrasal verb)" },
  },
  {
    segments: [
      {
        type: "text",
        text:
          'That was my signal. I threw the smoke rocket through the window. "Fire!" I cried. The crowd in the street took up the cry. Smoke poured into the room.',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'Now I knew what Holmes wanted. When a person believes the house is burning, they will run to ' },
      {
        type: "gloss",
        id: `${ch4Id}:rescue`,
        word: "rescue",
        ipa: "/ˈreskjuː/",
        pos: "verb / noun",
        translation: "kurtarmak, kurtarma",
        example: "She ran to rescue the photograph.",
      },
      { type: "text", text: " what they value most. The thing they cannot lose." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'Miss Adler did exactly that. She ran to a sliding panel above the bell-pull on the right side of the room. She pulled it open, and I caught a glimpse of a long photograph inside. Then someone called from the street that the fire was a false alarm. The crowd became calm. Holmes apologised, stood up — somewhat recovered — and we left the house.',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"You did well, Watson," he said as we walked. "I know now where the photograph is. Tomorrow morning, before she wakes, we shall return with the King and recover it. The case is essentially solved."',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'But the next morning, Briony Lodge was empty. A note for Mr Sherlock Holmes lay on the hall table. The handwriting was small and quick. ' },
      {
        type: "gloss",
        id: `${ch4Id}:outwitted`,
        word: "outwitted",
        ipa: "/aʊtˈwɪtɪd/",
        pos: "verb (past)",
        translation: "alt etti, kandırdı",
        example: "The young woman outwitted the great detective.",
      },
      { type: "text", text: ' the great detective.' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"My dear Mr Sherlock Holmes," the letter began, "I had been warned that if the King hired anyone, the agent would be you. I dressed as a young man, walked beside you in the street, and bade you good-night. Your disguise as a clergyman was very fine — but I knew. I have left England with the man I love. The photograph stays with me, but only as a defence — should the King ever try to harm me, it will appear. Otherwise, it sleeps. Yours faithfully, Irene Norton, née Adler."',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'Holmes held the letter for a long moment. He laughed — softly, with admiration. "She is the woman," he said. "She would have made an admirable detective." And from that day on, when he speaks of her, it is always in that single word: THE woman.',
      },
    ],
  },
];

const ch4ParagraphsA2: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "The next morning Holmes had a plan. He dressed as an old kind clergyman. We walked to Briony Lodge. I had a small smoke rocket in my pocket. \"When the window opens,\" he said, \"throw it inside. Then shout 'Fire!'\"",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'Outside Miss Adler\'s house, two men were fighting. A small ' },
      {
        type: "gloss",
        id: `${ch4Id}:scuffle`,
        word: "scuffle",
        ipa: "/ˈskʌfəl/",
        pos: "noun",
        translation: "kavga",
        example: "A scuffle broke out.",
      },
      { type: "text", text: " began. Holmes ran in to stop them. He fell to the ground. His face was red. The men ran. A small crowd came. Miss Adler came to her door." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text: '"He is hurt!" the people cried. "Bring him inside!"',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'They carried Holmes into the house. They put him in the ' },
      {
        type: "gloss",
        id: `${ch4Id}:drawing-room`,
        word: "drawing-room",
        ipa: "/ˈdrɔːɪŋ ruːm/",
        pos: "noun",
        translation: "salon",
        example: "He sat in the drawing-room.",
      },
      { type: "text", text: ". Miss Adler said, \"Open the window. He needs air.\" She opened it." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'That was my signal. I threw the rocket through the window. "Fire!" I cried. The crowd in the street shouted "Fire!" too. Smoke filled the room.',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'I understood then. When a person thinks her house is burning, she runs to save what she loves most. To ' },
      {
        type: "gloss",
        id: `${ch4Id}:rescue`,
        word: "rescue",
        ipa: "/ˈreskjuː/",
        pos: "verb",
        translation: "kurtarmak",
        example: "She ran to rescue her child.",
      },
      { type: "text", text: " the thing she cannot lose." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'Miss Adler did exactly that. She ran to a small panel above the bell. She opened it. I saw a long photograph inside. Then someone shouted "False alarm!" The crowd was calm again. Holmes said sorry and we left.',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"Well done, Watson," he said. "Now I know. Tomorrow we will come back with the King and take the photograph."',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'But the next morning, the house was empty. A note was on the table. The young woman ' },
      {
        type: "gloss",
        id: `${ch4Id}:outwitted`,
        word: "outwitted",
        ipa: "/aʊtˈwɪtɪd/",
        pos: "verb",
        translation: "kandırdı",
        example: "She outwitted the detective.",
      },
      { type: "text", text: ' the great detective.' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"My dear Mr Sherlock Holmes," the letter said, "I knew the King would send you. I dressed as a man. I walked beside you in the street. I said goodnight to you. Your disguise was good — but I knew. I have left England with the man I love. I will keep the photograph safe. Yours, Irene Norton, née Adler."',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'Holmes held the letter. He laughed quietly. "She is the woman," he said. "She would have been an excellent detective." From that day, he always called her THE woman.',
      },
    ],
  },
];

const ch4: ChapterData = {
  meta: {
    id: ch4Id,
    bookId: STORY_PREFIX,
    number: 4,
    title: "The Final Deduction",
    author: "Sir Arthur Conan Doyle",
    readMinutes: 10,
    complexity: "Intermediate",
    status: "available",
  },
  paragraphsByLevel: {
    A1: ch4ParagraphsA2,
    A2: ch4ParagraphsA2,
    B1: ch4ParagraphsB1,
    B2: ch4ParagraphsB1,
    C1: ch4ParagraphsB1,
    C2: ch4ParagraphsB1,
  },
  decision: {
    question: "How does Holmes feel about being outwitted?",
    options: [
      { id: "respect", icon: "Sparkles", label: "Quiet admiration" },
      { id: "frustration", icon: "Hourglass", label: "Frustration with the King" },
      { id: "relief", icon: "DoorOpen", label: "Relief — the case is closed" },
    ],
  },
};

export const chapters: Record<number, ChapterData> = {
  1: ch1,
  2: ch2,
  3: ch3,
  4: ch4,
};

export function getChapter(chapterNumber: number): ChapterData | null {
  return chapters[chapterNumber] ?? null;
}

export function getChapterParagraphs(
  chapterNumber: number,
  cefr: CefrLevel,
): Paragraph[] {
  const ch = chapters[chapterNumber];
  if (!ch) return [];
  return ch.paragraphsByLevel[cefr] ?? ch.paragraphsByLevel.B1;
}

export const sherlockHolmesCharacter = sherlockCharacter;
export const bakerStreetSceneInfo = bakerStreetScene;
