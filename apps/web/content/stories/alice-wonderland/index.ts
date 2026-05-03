/**
 * Alice's Adventures in Wonderland — Lewis Carroll (public domain).
 * Chapter 1: Down the rabbit hole.
 */

import type { BookContent } from "../types";
import type { Paragraph } from "@/components/reading/ChapterContent";
import { images } from "@/lib/content/fixtures";

const BOOK_ID = "alice-wonderland";

const ch1B1: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "Alice was beginning to get very tired of sitting beside her sister on the river bank. She had nothing to do. Once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it. \"And what is the use of a book,\" thought Alice, \"without pictures or conversations?\"",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "She was thinking — as well as she could, for the hot day made her feel sleepy and stupid — whether the pleasure of making a daisy-chain was worth the trouble of getting up to pick the daisies. Then suddenly a White Rabbit with pink eyes ran close by her.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'There was nothing very strange in that. Nor did Alice think it strange when she heard the Rabbit say to itself, "Oh dear! Oh dear! I shall be too late!" But when the Rabbit actually took a watch out of its ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:waistcoat`,
        word: "waistcoat",
        ipa: "/ˈweɪskoʊt/",
        pos: "noun",
        translation: "yelek",
        example: "He wore a waistcoat under his coat.",
      },
      { type: "text", text: '-pocket and looked at it and then hurried on, Alice jumped to her feet. It flashed across her mind that she had never before seen a rabbit with either a waistcoat-pocket or a watch to take out of it.' },
    ],
    trailingGloss: { verb: "took out", gloss: "çıkardı (phrasal verb)" },
  },
  {
    segments: [
      { type: "text", text: 'Burning with ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:curiosity`,
        word: "curiosity",
        ipa: "/ˌkjʊriˈɒsəti/",
        pos: "noun",
        translation: "merak",
        example: "Curiosity carried her across the field.",
      },
      { type: "text", text: ', she ran across the field after it. She was just in time to see it pop down a large rabbit-hole under the hedge.' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "In another moment, Alice went down after it, never once considering how in the world she was to get out again. The rabbit-hole went straight on like a tunnel for some way, and then dipped suddenly down — so suddenly that Alice had not a moment to think about stopping herself before she found she was falling down what seemed to be a very deep well.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "Either the well was very deep, or she fell very slowly, for she had plenty of time as she went down to look about her, and to wonder what was going to happen next. She tried to look down and make out what she was coming to, but it was too dark to see anything.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'Then she looked at the sides of the well. They were filled with cupboards and book-shelves. Here and there she saw maps and pictures hung upon ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:pegs`,
        word: "pegs",
        ipa: "/peɡz/",
        pos: "noun (plural)",
        translation: "askılar, çiviler",
        example: "Coats hung from wooden pegs on the wall.",
      },
      { type: "text", text: '. She took down a jar from one of the shelves as she passed. It was labelled "ORANGE MARMALADE", but to her great disappointment it was empty. She did not like to drop the jar — it might kill somebody — so she managed to put it into one of the cupboards as she fell past it.' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"Well!" thought Alice to herself. "After such a fall as this, I shall think nothing of tumbling down stairs! How brave they\'ll all think me at home! Why, I wouldn\'t say anything about it, even if I fell off the top of the house!" Which was very probably true.',
      },
    ],
  },
];

const ch1A2: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "Alice was very tired. She was sitting next to her sister on the river bank. There was nothing to do. She looked at her sister's book. But the book had no pictures and no talking. \"What is the use of a book,\" Alice thought, \"with no pictures and no talking?\"",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "It was a hot day. She felt sleepy and slow. She wondered: should I make a chain of daisies? But it was so hot. Then suddenly a White Rabbit with pink eyes ran past her.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'It was strange — but not very strange. Then she heard the Rabbit say, "Oh dear! Oh dear! I will be late!" Then the Rabbit took out a watch from its ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:waistcoat`,
        word: "waistcoat",
        ipa: "/ˈweɪskoʊt/",
        pos: "noun",
        translation: "yelek",
        example: "He wore a waistcoat.",
      },
      { type: "text", text: ". Alice jumped up. She had never seen a rabbit with a waistcoat or a watch before!" },
    ],
  },
  {
    segments: [
      { type: "text", text: 'She was very ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:curious`,
        word: "curious",
        ipa: "/ˈkjʊəriəs/",
        pos: "adjective",
        translation: "meraklı",
        example: "She was curious about the new house.",
      },
      { type: "text", text: '. She ran across the field after the Rabbit. She saw it go down into a big rabbit-hole.' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "Alice went down too. She did not think about coming back. The hole was like a long tunnel. Then it went down — straight down. Alice was falling. She fell down a deep well.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "She fell slowly. Or maybe the well was very deep. She had time to look around. She tried to see the bottom, but it was too dark.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'On the walls, she saw cupboards and book-shelves. Here and there were maps and pictures on ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:pegs`,
        word: "pegs",
        ipa: "/peɡz/",
        pos: "noun",
        translation: "askılar",
        example: "Coats hung on pegs.",
      },
      { type: "text", text: '. She took a jar from a shelf. The label said "ORANGE MARMALADE". But the jar was empty. She did not want to drop it — it could hit someone below — so she put it on another shelf as she fell.' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"Well!" Alice thought. "After this fall, falling down the stairs is nothing! At home they will think I am very brave!"',
      },
    ],
  },
];

export const aliceWonderland: BookContent = {
  id: BOOK_ID,
  title: "Alice's Adventures in Wonderland",
  author: "Lewis Carroll",
  description:
    "A girl, a waistcoated rabbit, and a fall through the floor of the world. Bring your curiosity.",
  cefrRange: "A2 → B1",
  totalChapters: 12,
  primaryCharacterId: "alice",
  characters: {
    alice: {
      name: "Alice",
      role: "A Curious Girl",
      quote: "Curiouser and curiouser!",
      portraitSrc: "",
      voicePreference: "female-uk",
    },
    "white-rabbit": {
      name: "The White Rabbit",
      role: "In a Hurry, Always",
      quote: "Oh dear! Oh dear! I shall be too late!",
      portraitSrc: "",
      voicePreference: "male-uk",
    },
  },
  scene: {
    caption: "Down the rabbit-hole — a tunnel of curiosities",
    imageSrc: images.aliceInWonderland,
  },
  chapters: {
    1: {
      meta: {
        id: `${BOOK_ID}:1`,
        bookId: BOOK_ID,
        number: 1,
        title: "Down the Rabbit Hole",
        author: "Lewis Carroll",
        readMinutes: 7,
        complexity: "Elementary",
        status: "available",
      },
      paragraphsByLevel: {
        A1: ch1A2,
        A2: ch1A2,
        B1: ch1B1,
        B2: ch1B1,
        C1: ch1B1,
        C2: ch1B1,
      },
      decision: {
        question: "Where does Alice land?",
        options: [
          { id: "door", icon: "DoorOpen", label: "A hall of locked doors" },
          { id: "table", icon: "Hourglass", label: "A glass table with a key" },
          { id: "garden", icon: "Footprints", label: "A garden of singing flowers" },
        ],
      },
    },
    2: {
      meta: {
        id: `${BOOK_ID}:2`,
        bookId: BOOK_ID,
        number: 2,
        title: "The Hall of Doors",
        author: "Lewis Carroll",
        readMinutes: 4,
        complexity: "Elementary",
        status: "available",
      },
      paragraphsByLevel: {
        A1: aliceCh2B1(),
        A2: aliceCh2B1(),
        B1: aliceCh2B1(),
        B2: aliceCh2B1(),
        C1: aliceCh2B1(),
        C2: aliceCh2B1(),
      },
      decision: {
        question: "How can Alice reach the loveliest garden?",
        options: [
          { id: "shrink", icon: "Hourglass", label: "Find a way to shrink small enough" },
          { id: "force", icon: "DoorOpen", label: "Force the door wider" },
          { id: "give-up", icon: "Footprints", label: "Try a different door" },
        ],
      },
    },
    3: {
      meta: {
        id: `${BOOK_ID}:3`,
        bookId: BOOK_ID,
        number: 3,
        title: "The Pool of Tears",
        author: "Lewis Carroll",
        readMinutes: 4,
        complexity: "Elementary",
        status: "available",
      },
      paragraphsByLevel: {
        A1: aliceCh3B1(),
        A2: aliceCh3B1(),
        B1: aliceCh3B1(),
        B2: aliceCh3B1(),
        C1: aliceCh3B1(),
        C2: aliceCh3B1(),
      },
      decision: {
        question: "Should Alice swim toward the Mouse?",
        options: [
          { id: "swim", icon: "Footprints", label: "Swim and speak gently" },
          { id: "wait", icon: "Hourglass", label: "Wait for the Mouse to come" },
          { id: "shore", icon: "DoorOpen", label: "Try to reach dry land" },
        ],
      },
    },
  },
};

function aliceCh2B1() {
  return [
    {
      segments: [
        {
          type: "text" as const,
          text:
            "After the long fall, Alice landed at last upon a heap of sticks and dry leaves. She was not hurt at all, and jumped to her feet in a moment. Before her, another long passage stretched away. The White Rabbit was in sight, hurrying down it.",
        },
      ],
    },
    {
      segments: [
        { type: "text" as const, text: "Away went Alice like the wind. She was just in time to hear him say, \"Oh my ears and " },
        {
          type: "gloss" as const,
          id: `${BOOK_ID}:2:whiskers`,
          word: "whiskers",
          ipa: "/ˈwɪskərz/",
          pos: "noun",
          translation: "bıyıklar",
          example: "The cat twitched its whiskers.",
        },
        { type: "text" as const, text: ", how late it's getting!\" — and then he was gone. Alice followed and found herself in a long, low hall, lit by lamps hanging from the roof." },
      ],
    },
    {
      segments: [
        {
          type: "text" as const,
          text:
            "There were doors all round the hall, but they were all locked. Alice walked up and down. Suddenly she came upon a little three-legged table, all made of solid glass. There was nothing on it but a tiny golden key. Alice tried it in every door, but the locks were too large or the key was too small.",
        },
      ],
    },
    {
      segments: [
        { type: "text" as const, text: "On the second time round, she came upon a low " },
        {
          type: "gloss" as const,
          id: `${BOOK_ID}:2:curtain`,
          word: "curtain",
          ipa: "/ˈkɜːrtən/",
          pos: "noun",
          translation: "perde",
          example: "She drew back the curtain.",
        },
        { type: "text" as const, text: " she had not noticed before. Behind it was a small door, only fifteen inches high. The little golden key fitted exactly. Alice opened it and saw the loveliest garden you ever saw — but she could not even put her head through. \"Without my shoulders,\" she thought, \"my head is of very little use.\"" },
      ],
    },
  ];
}

function aliceCh3B1() {
  return [
    {
      segments: [
        {
          type: "text" as const,
          text:
            "She went back to the table. This time she found a small bottle on it (which was certainly not there before), with a paper label, with the words \"DRINK ME\" beautifully printed in large letters. Alice tasted it — it had a mixed flavour of cherry-tart, custard, pineapple, roast turkey, toffee, and hot buttered toast — and she very soon finished it off.",
        },
      ],
    },
    {
      segments: [
        { type: "text" as const, text: "\"What a curious feeling!\" said Alice. \"I must be " },
        {
          type: "gloss" as const,
          id: `${BOOK_ID}:3:shutting-up`,
          word: "shutting up",
          ipa: "/ˈʃʌtɪŋ ʌp/",
          pos: "phrasal verb",
          translation: "küçülmek (Carroll'un kelime oyunu)",
          example: "I must be shutting up like a telescope!",
        },
        { type: "text" as const, text: " like a telescope!\" And so she was: she was now only ten inches high. Now she could go through the little door — but the key was on the table, far above her. She sat down and cried." },
      ],
    },
    {
      segments: [
        {
          type: "text" as const,
          text:
            "Before long there was a large pool all round her, four inches deep. Then she heard a little splashing in the distance — something was swimming. A Mouse, slipped by her side and looked at her curiously, with one bright eye.",
        },
      ],
    },
  ];
}
