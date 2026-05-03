/**
 * The Great Gatsby — F. Scott Fitzgerald (US public domain since 2021).
 * Chapter 1: Nick Carraway watches a stranger on the lawn next door.
 */

import type { BookContent } from "../types";
import type { Paragraph } from "@/components/reading/ChapterContent";
import { images } from "@/lib/content/fixtures";

const BOOK_ID = "great-gatsby";

const ch1B1: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "I lived at West Egg, the less fashionable of two villages on a strip of land east of New York. My small house stood between the mansions of millionaires. To the right of mine, an enormous house with a marble pool and forty acres of lawn — Gatsby's place, though I did not know that yet.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: "It was a warm summer evening. I had come home late and was looking out across the water at the long, blue " },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:bay`,
        word: "bay",
        ipa: "/beɪ/",
        pos: "noun",
        translation: "körfez",
        example: "The bay was calm under the moon.",
      },
      { type: "text", text: '. The lights of East Egg twinkled in the dark. Music drifted across from somewhere — a slow, sad tune.' },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "Then I noticed I was not alone. Fifty feet away, a figure had appeared from the shadow of my neighbour's mansion. He stood with his hands in his pockets, looking at the silver pepper of the stars. Something in his slow movement made me think he was the owner — that this was Gatsby himself.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "I decided to call to him. After all, Miss Baker had mentioned him at dinner, and that would do for an introduction. But I gave it up at once, for he gave a sudden sign that he was content to be alone. He stretched out his arms toward the dark water in a curious way.",
      },
    ],
    trailingGloss: { verb: "gave it up", gloss: "vazgeçti (phrasal verb)" },
  },
  {
    segments: [
      { type: "text", text: "Far away, across the bay, I could see a single green " },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:dock-light`,
        word: "dock-light",
        ipa: "/dɒk laɪt/",
        pos: "noun",
        translation: "iskele lambası",
        example: "He stared at the green dock-light across the water.",
      },
      { type: "text", text: ", small and far. It might have been the end of a private dock. When I looked back at Gatsby, he had vanished. I was alone again in the unquiet darkness." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "Later I learned that he stood there often — sometimes for hours — reaching toward that distant green light as if it were a star he had named, a thing he might one day pull down from the sky.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'But that first night I knew nothing. I went inside, poured a glass of water, and sat in the dark.',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'The next morning brought a thick yellow ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:invitation`,
        word: "invitation",
        ipa: "/ˌɪnvɪˈteɪʃən/",
        pos: "noun",
        translation: "davetiye",
        example: "An invitation arrived in the morning post.",
      },
      { type: "text", text: ' through my door. It was hand-delivered. The signature read: "Yours sincerely, J. Gatsby."' },
    ],
  },
];

const ch1A2: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "I lived at West Egg, the smaller of two villages east of New York. My small house was between the houses of rich people. To the right of my house, there was a very big mansion with a marble pool and a huge lawn — Gatsby's house, but I didn't know that yet.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: "It was a warm summer evening. I came home late. I looked across the water at the dark blue " },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:bay`,
        word: "bay",
        ipa: "/beɪ/",
        pos: "noun",
        translation: "körfez",
        example: "The bay was calm.",
      },
      { type: "text", text: ". The lights of East Egg shone in the dark. I heard slow music far away." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "Then I saw I was not alone. A man was standing fifty feet away. He was in front of my neighbour's mansion. He had his hands in his pockets. He looked at the stars. I thought he was the owner. Maybe this was Gatsby.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "I wanted to call him. Miss Baker talked about him at dinner. But I stopped — he wanted to be alone. He stretched his arms to the dark water.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: "Across the water I saw a small green " },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:dock-light`,
        word: "dock-light",
        ipa: "/dɒk laɪt/",
        pos: "noun",
        translation: "iskele lambası",
        example: "A green dock-light shone across the water.",
      },
      { type: "text", text: ". When I looked again, Gatsby was gone." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          "Later I learned that he stood there often. For hours. Reaching toward that green light. Like it was a star.",
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'I went inside and sat in the dark.',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'The next morning a thick yellow ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:invitation`,
        word: "invitation",
        ipa: "/ˌɪnvɪˈteɪʃən/",
        pos: "noun",
        translation: "davetiye",
        example: "An invitation arrived.",
      },
      { type: "text", text: ' came to my door. It said: "Yours sincerely, J. Gatsby."' },
    ],
  },
];

export const greatGatsby: BookContent = {
  id: BOOK_ID,
  title: "The Great Gatsby",
  author: "F. Scott Fitzgerald",
  description:
    "A summer on Long Island in 1922. A green light across the bay. A man named Gatsby, reaching for something that may not be there.",
  cefrRange: "B1 → B2",
  totalChapters: 9,
  primaryCharacterId: "nick-carraway",
  characters: {
    "nick-carraway": {
      name: "Nick Carraway",
      role: "Narrator — Bond Salesman, Newcomer",
      quote: "I was within and without, simultaneously enchanted and repelled.",
      portraitSrc: "",
      voicePreference: "male-us",
    },
    "jay-gatsby": {
      name: "Jay Gatsby",
      role: "The Man on the Lawn",
      quote: "Can't repeat the past? Why of course you can!",
      portraitSrc: "",
      voicePreference: "male-us",
    },
  },
  scene: {
    caption: "West Egg, Long Island — summer of 1922",
    imageSrc: images.greatGatsby,
  },
  chapters: {
    1: {
      meta: {
        id: `${BOOK_ID}:1`,
        bookId: BOOK_ID,
        number: 1,
        title: "The Light Across the Water",
        author: "F. Scott Fitzgerald",
        readMinutes: 8,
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
        question: "What should Nick do with the invitation?",
        options: [
          { id: "go", icon: "Footprints", label: "Go to the party tonight" },
          { id: "wait", icon: "Hourglass", label: "Wait — observe a little longer" },
          { id: "decline", icon: "DoorOpen", label: "Decline politely" },
        ],
      },
    },
    2: {
      meta: {
        id: `${BOOK_ID}:2`,
        bookId: BOOK_ID,
        number: 2,
        title: "Music From the Lawn",
        author: "F. Scott Fitzgerald",
        readMinutes: 9,
        complexity: "Intermediate",
        status: "available",
      },
      paragraphsByLevel: {
        A1: buildGatsbyCh2B1(),
        A2: buildGatsbyCh2B1(),
        B1: buildGatsbyCh2B1(),
        B2: buildGatsbyCh2B1(),
        C1: buildGatsbyCh2B1(),
        C2: buildGatsbyCh2B1(),
      },
      decision: {
        question: "What does Nick decide about the man on the lawn?",
        options: [
          { id: "approach", icon: "Footprints", label: "Approach him directly" },
          { id: "observe", icon: "Hourglass", label: "Watch a while longer" },
          { id: "ask-jordan", icon: "Sparkles", label: "Ask Jordan about him" },
        ],
      },
    },
  },
};

function buildGatsbyCh2B1() {
  return [
    {
      segments: [
        {
          type: "text" as const,
          text:
            "I dressed for the party with the kind of care strangers reserve for ceremonies they don't quite understand. The yellow invitation lay on the table, signed in a hurried hand. By half-past eight, music was already drifting across the lawn — not loud, exactly, but constant. The kind of sound a city makes from a long way off.",
        },
      ],
    },
    {
      segments: [
        { type: "text" as const, text: "I walked across the strip of grass that separated my small house from his enormous one. The gardens were already crowded. Men and girls came and went in groups, some carrying " },
        {
          type: "gloss" as const,
          id: `${BOOK_ID}:2:champagne`,
          word: "champagne",
          ipa: "/ʃæmˈpeɪn/",
          pos: "noun",
          translation: "şampanya",
          example: "Trays of champagne moved among the guests.",
        },
        { type: "text" as const, text: " trays. Nobody seemed to know who anyone else was. I was almost certain I was the only guest who had been formally invited — the rest had simply heard about Gatsby's parties and come." },
      ],
    },
    {
      segments: [
        {
          type: "text" as const,
          text:
            `A pretty girl in yellow stopped near me. "Hello," she said, smiling as though we'd met before. "Do you know Mr Gatsby?" "I came on his invitation," I said. "Have you ever met him?" She laughed. "I doubt anyone has. People come and go and never meet the host. That's part of the legend."`,
        },
      ],
    },
    {
      segments: [
        { type: "text" as const, text: "I drifted toward the orchestra, trying to look as though I belonged. A tall, slender woman with a haughty face was standing by herself at the edge of the dance floor. I recognised her at once — Jordan Baker, the golf champion. She looked at me with that careful " },
        {
          type: "gloss" as const,
          id: `${BOOK_ID}:2:detachment`,
          word: "detachment",
          ipa: "/dɪˈtætʃmənt/",
          pos: "noun",
          translation: "mesafelilik, ayrılık",
          example: "She watched the party with cool detachment.",
        },
        { type: "text" as const, text: " athletes carry into society." },
      ],
    },
    {
      segments: [
        {
          type: "text" as const,
          text:
            `"Nick Carraway," I said. She remembered my name; she'd met Daisy and me once before. "Do you know who Gatsby is?" I asked. "Some say he's a German spy in the war," she answered, casually. "Others say he killed a man. He's never quite the same in two stories. That's how you know."`,
        },
      ],
    },
    {
      segments: [
        { type: "text" as const, text: "Around midnight, Jordan and I found ourselves at a small table. A man near my own age was sitting there, talking quietly. He was wearing a calm, slightly amused expression that seemed to say: I see everything but choose what I show. \"Your face is familiar,\" he said to me. \"Weren't you in the First Division during the war?\" When I answered yes, he nodded. \"I was in the Seventh Infantry. I knew I'd seen you somewhere.\" He smiled, and added, almost as an afterthought, \"I'm Gatsby.\"" },
      ],
    },
    {
      segments: [
        { type: "text" as const, text: 'It was the kind of smile you might come across only four or five times in life. It seemed to understand you exactly as far as you wanted to be understood, and to believe in you exactly as you would like to be believed in. Then, abruptly, the ' },
        {
          type: "gloss" as const,
          id: `${BOOK_ID}:2:illusion`,
          word: "illusion",
          ipa: "/ɪˈluːʒən/",
          pos: "noun",
          translation: "yanılsama",
          example: "The illusion vanished when he spoke the next word.",
        },
        { type: "text" as const, text: ' faded, and he was just an elegant young man, in his early thirties, with a careful, formal way of speaking. The host, after all this, was sitting next to me — and I had not known.' },
      ],
    },
  ];
}
