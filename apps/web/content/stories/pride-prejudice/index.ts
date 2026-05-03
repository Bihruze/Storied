/**
 * Pride and Prejudice — Jane Austen (public domain).
 * Chapter 1: Mrs Bennet learns that Netherfield Park has a tenant.
 */

import type { BookContent } from "../types";
import type { Paragraph } from "@/components/reading/ChapterContent";
import { images } from "@/lib/content/fixtures";

const BOOK_ID = "pride-and-prejudice";

const ch1B1: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "Everyone in Hertfordshire knows it: a young man with a good fortune must be in search of a wife. So when news arrived that Netherfield Park had a new tenant, the village began to talk at once.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'Mrs Bennet rushed into the room. "My dear Mr Bennet, have you heard? Netherfield is taken at last! By a young man of large ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:fortune`,
        word: "fortune",
        ipa: "/ˈfɔːrtʃuːn/",
        pos: "noun",
        translation: "servet, talih",
        example: "He inherited a small fortune from his uncle.",
      },
      { type: "text", text: '. A single man — and very handsome, they say."' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'Mr Bennet looked up from his book without much interest. "And what is his name?" he asked.',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: '"Bingley. He has come from the north. He took up the lease today, and he plans to be at Netherfield by Michaelmas. He brings four or five thousand a year. Imagine — for our girls!"' },
    ],
    trailingGloss: { verb: "took up", gloss: "kabul etti, üzerine aldı (phrasal verb)" },
  },
  {
    segments: [
      {
        type: "text",
        text:
          'Mr Bennet smiled to himself. "How shall this affect them?" he asked.',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: '"My dear, you must know that I am thinking of his marrying one of them. So you must call ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:upon`,
        word: "upon",
        ipa: "/əˈpɒn/",
        pos: "preposition",
        translation: "üzerine, için",
        example: "She called upon her old friend.",
      },
      { type: "text", text: ' him as soon as he comes."' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'Mr Bennet shook his head. "I see no reason to. You and the girls may go, or you may send them by themselves — that might be even better. For you are as handsome as any of them, and Mr Bingley may like you the best of the party."',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: '"My dear, you flatter me. I certainly have had my share of beauty, but I do not pretend to be anything ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:extraordinary`,
        word: "extraordinary",
        ipa: "/ɪkˈstrɔːrdənəri/",
        pos: "adjective",
        translation: "olağanüstü",
        example: "She had an extraordinary memory for names.",
      },
      { type: "text", text: ' now. When a woman has five grown-up daughters, she must give over thinking of her own beauty."' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"In such cases a woman has not often much beauty to think of," Mr Bennet replied dryly.',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"But, my dear, you must indeed go and see Mr Bingley when he arrives in the neighbourhood. Indeed you must — for it will be impossible for us to visit him if you do not."',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'Mr Bennet was such a strange mixture of sharp wit and quiet humour that even after twenty-three years of marriage, his wife could never quite read him. The day was warm. The five daughters — Jane, Elizabeth, Mary, Kitty and Lydia — sat in the next room, listening intently.',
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
          "Everyone in Hertfordshire knows that a young man with money must want a wife. So when Netherfield Park got a new tenant, the village started talking right away.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'Mrs Bennet ran into the room. "My dear, have you heard? Netherfield has someone! A young man with a big ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:fortune`,
        word: "fortune",
        ipa: "/ˈfɔːrtʃuːn/",
        pos: "noun",
        translation: "servet",
        example: "He has a small fortune.",
      },
      { type: "text", text: '. He is single. He is handsome, they say."' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text: 'Mr Bennet looked up from his book. "What is his name?" he asked.',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: '"Bingley. He came from the north. He took the house today. He has four or five thousand a year. Think — for our daughters!"' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'Mr Bennet smiled. "And how does this affect them?" he asked.',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: '"My dear, I want one of them to marry him. So you must visit him when he arrives."' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"I do not see why," Mr Bennet said. "You and the girls can go, or send them alone. You are as pretty as any of them. Mr Bingley may like you best."',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: '"You are too kind. I had my share of beauty long ago. Now I am ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:ordinary`,
        word: "ordinary",
        ipa: "/ˈɔːrdəneri/",
        pos: "adjective",
        translation: "sıradan",
        example: "She is an ordinary woman.",
      },
      { type: "text", text: '. With five grown daughters, a woman stops thinking about her own beauty."' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"In that case she does not have much beauty to think about," he said with a smile.',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"My dear, you really must go to see Mr Bingley. We cannot visit him if you do not visit first. The five daughters — Jane, Elizabeth, Mary, Kitty and Lydia — listened from the next room."',
      },
    ],
  },
];

export const prideAndPrejudice: BookContent = {
  id: BOOK_ID,
  title: "Pride and Prejudice",
  author: "Jane Austen",
  description:
    "A regency comedy of manners — five sisters, a handsome bachelor, and a sharp-tongued mother who will not be ignored.",
  cefrRange: "A2 → B1",
  totalChapters: 6,
  primaryCharacterId: "elizabeth-bennet",
  characters: {
    "elizabeth-bennet": {
      name: "Elizabeth Bennet",
      role: "The Second Daughter",
      quote: "I could easily forgive his pride, if he had not mortified mine.",
      portraitSrc: "",
      voicePreference: "female-uk",
    },
    "mr-bennet": {
      name: "Mr Bennet",
      role: "The Father — A Dry Wit",
      quote: "An unhappy alternative is before you, Elizabeth.",
      portraitSrc: "",
      voicePreference: "male-uk",
    },
  },
  scene: {
    caption: "Longbourn, Hertfordshire — autumn afternoon",
    imageSrc: images.prideAndPrejudice,
  },
  chapters: {
    1: {
      meta: {
        id: `${BOOK_ID}:1`,
        bookId: BOOK_ID,
        number: 1,
        title: "Mr Bingley Comes to Netherfield",
        author: "Jane Austen",
        readMinutes: 7,
        complexity: "Intermediate",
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
        question: "What should Mr Bennet do?",
        options: [
          { id: "visit", icon: "Footprints", label: "Visit Mr Bingley today" },
          { id: "delay", icon: "Hourglass", label: "Wait a few days" },
          { id: "refuse", icon: "DoorOpen", label: "Refuse — Mrs Bennet may go alone" },
        ],
      },
    },
    2: {
      meta: {
        id: `${BOOK_ID}:2`,
        bookId: BOOK_ID,
        number: 2,
        title: "Mr Darcy's Entrance",
        author: "Jane Austen",
        readMinutes: 5,
        complexity: "Intermediate",
        status: "available",
      },
      paragraphsByLevel: {
        A1: buildPridePrejudiceCh2B1(),
        A2: buildPridePrejudiceCh2B1(),
        B1: buildPridePrejudiceCh2B1(),
        B2: buildPridePrejudiceCh2B1(),
        C1: buildPridePrejudiceCh2B1(),
        C2: buildPridePrejudiceCh2B1(),
      },
      decision: {
        question: "How is Mr Darcy received at Netherfield?",
        options: [
          { id: "admired", icon: "Sparkles", label: "Admired at first, then judged proud" },
          { id: "loved", icon: "Footprints", label: "Universally loved like Bingley" },
          { id: "ignored", icon: "Hourglass", label: "Quietly ignored by the company" },
        ],
      },
    },
    3: {
      meta: {
        id: `${BOOK_ID}:3`,
        bookId: BOOK_ID,
        number: 3,
        title: "The Tolerable Slight",
        author: "Jane Austen",
        readMinutes: 4,
        complexity: "Intermediate",
        status: "available",
      },
      paragraphsByLevel: {
        A1: buildPridePrejudiceCh3B1(),
        A2: buildPridePrejudiceCh3B1(),
        B1: buildPridePrejudiceCh3B1(),
        B2: buildPridePrejudiceCh3B1(),
        C1: buildPridePrejudiceCh3B1(),
        C2: buildPridePrejudiceCh3B1(),
      },
      decision: {
        question: "How should Elizabeth respond to Mr Darcy's slight?",
        options: [
          { id: "laugh", icon: "Sparkles", label: "Laugh it off, openly" },
          { id: "ignore", icon: "Hourglass", label: "Quietly ignore him" },
          { id: "study", icon: "Footprints", label: "Watch him more closely" },
        ],
      },
    },
  },
};

function buildPridePrejudiceCh2B1() {
  return [
    {
      segments: [
        {
          type: "text" as const,
          text:
            'A few days later, the long-anticipated ' +
            'evening came at last. Sir William Lucas had been to call on Mr Bingley and reported him "amazingly fond of dancing." So when Netherfield opened its doors for a country ball, every family in Hertfordshire was eager to attend. The Bennet daughters, in particular, dressed with unusual care.',
        },
      ],
    },
    {
      segments: [
        { type: "text" as const, text: "Mr Bingley arrived with two ladies — his sisters, very fashionable in their dress — and a single, tall gentleman who attracted the attention of every woman in the room. Whispers ran through the company: ten thousand a year, an estate in Derbyshire, and a face fine enough to inspire poetry. His name was " },
        {
          type: "gloss" as const,
          id: `${BOOK_ID}:2:darcy`,
          word: "Darcy",
          ipa: "/ˈdɑːrsi/",
          pos: "proper noun",
          translation: "Darcy (karakter ismi)",
          example: "Mr Darcy entered the room without smiling.",
        },
        { type: "text" as const, text: "." },
      ],
    },
    {
      segments: [
        {
          type: "text" as const,
          text:
            'For the first half-hour, the company looked at Mr Darcy with admiration. After that, his manners cooled their feelings. He danced only with Miss Bingley and her sister, refused an introduction to any other lady, and spent the rest of the evening walking up and down the room, speaking only to his own party. He was declared the proudest, most disagreeable man in the world — a sad contrast to his friend Bingley, who was lively, easy, and never missed a dance.',
        },
      ],
    },
    {
      segments: [
        { type: "text" as const, text: "Elizabeth Bennet had been obliged to sit down for two dances — there were not enough partners. While she sat, Mr Bingley came to ask Mr Darcy why he was not dancing. \"Come, Darcy. There is one of Miss Bennet's sisters very near you, and very pretty too. Let me ask my partner to introduce you.\"" },
      ],
    },
  ];
}

function buildPridePrejudiceCh3B1() {
  return [
    {
      segments: [
        {
          type: "text" as const,
          text:
            'Darcy looked round, caught Elizabeth\'s eye for a moment, and turned away. "She is ',
        },
        {
          type: "gloss" as const,
          id: `${BOOK_ID}:3:tolerable`,
          word: "tolerable",
          ipa: "/ˈtɒlərəbəl/",
          pos: "adjective",
          translation: "katlanılır, idare eder",
          example: "She is tolerable — but not handsome enough to tempt me.",
        },
        {
          type: "text" as const,
          text:
            ', I suppose," he replied in a low voice that carried further than he intended, "but not handsome enough to tempt me. I am in no humour at present to give consequence to young ladies who are slighted by other men. You had better return to your partner and enjoy her smiles, for you are wasting your time with me."',
        },
      ],
    },
    {
      segments: [
        {
          type: "text" as const,
          text:
            'Mr Bingley did as he was told. Mr Darcy walked off. Elizabeth — who had heard every word — remained with no very cordial feelings towards him. She told the story afterward with great spirit among her friends; she had a lively, playful temper, which delighted in anything ridiculous.',
        },
      ],
    },
    {
      segments: [
        { type: "text" as const, text: "But the rest of the evening passed pleasantly. Bingley danced twice with Jane Bennet, and twice was a particular distinction. Mrs Bennet returned home with the conviction that the family's fortune was almost made, and was full of good humour even with " },
        {
          type: "gloss" as const,
          id: `${BOOK_ID}:3:vexation`,
          word: "vexation",
          ipa: "/vekˈseɪʃən/",
          pos: "noun",
          translation: "sıkıntı, can sıkıntısı",
          example: "Her vexation lasted only an hour.",
        },
        { type: "text" as const, text: " of the long ride home." },
      ],
    },
  ];
}
