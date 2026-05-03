/**
 * Edgar Allan Poe — "The Tell-Tale Heart" (public domain).
 * Two chapters split at the moment of the murder: ch1 builds the watch,
 * ch2 carries the cover-up and the confession. Source paragraphs are
 * unchanged from the original — the split is a structural reframe.
 */

import type { BookContent } from "../types";
import type { Paragraph } from "@/components/reading/ChapterContent";
import { images } from "@/lib/content/fixtures";

const BOOK_ID = "poe-tell-tale-heart";

const ch1B1: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          "True! — nervous — very, very dreadfully nervous I had been and am! But why will you say that I am mad? The disease had sharpened my senses — not destroyed — not dulled them. Above all, my hearing was sharp. I heard all things in the heaven and in the earth. I heard many things in hell. How then am I mad? Listen! And see how calmly, how sanely I can tell you the whole story.",
      },
    ],
  },
  {
    segments: [
      { type: "text", text: "It is impossible to say how the idea first entered my brain — but once it had been formed, it haunted me day and night. There was no real " },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:object`,
        word: "object",
        ipa: "/ˈɒbdʒɪkt/",
        pos: "noun",
        translation: "amaç, hedef",
        example: "There was no real object — only the idea.",
      },
      { type: "text", text: ". I loved the old man. He had never wronged me. He had never given me an insult. I had no desire for his gold. I think it was his eye! Yes, that was it. He had the eye of a vulture — pale blue, with a film over it. Whenever it fell upon me, my blood ran cold." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'And so I made up my mind to take the life of the old man, and so to rid myself of the eye for ever. Now this is the point. You think me mad. Madmen know nothing. But you should have seen me. You should have seen how wisely I proceeded — with what caution — with what foresight — with what care I went to work!',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: "I was never kinder to the old man than during the whole week before I killed him. And every night, about midnight, I turned the latch of his door and opened it — oh, so gently! And then, when I had made an opening big enough for my head, I put in a dark " },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:lantern`,
        word: "lantern",
        ipa: "/ˈlæntərn/",
        pos: "noun",
        translation: "fener",
        example: "He carried a closed dark lantern.",
      },
      { type: "text", text: ", all closed, closed, so that no light shone out, and then I thrust in my head. Oh, you would have laughed to see how cunningly I thrust it in! I moved it slowly — very, very slowly, so that I might not disturb the old man's sleep." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'On the eighth night I was more cautious than usual in opening the door. A watch\'s minute hand moves more quickly than mine did. Never before that night had I felt the extent of my own powers — of my own sagacity. I could scarcely contain my feelings of triumph. To think that I was opening the door, little by little, and he not even to dream of my secret deeds.',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'I had my head in, and was about to open the lantern, when my thumb slipped upon the metal fastening, and the old man sprang up in the bed, crying out — "Who\'s there?" I kept still and said nothing. For a whole hour I did not move a muscle. He had been lying awake ever since the first slight noise. His fears had been growing upon him. He had been trying to fancy them ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:groundless`,
        word: "groundless",
        ipa: "/ˈɡraʊndləs/",
        pos: "adjective",
        translation: "asılsız, dayanaksız",
        example: "He tried to call his fears groundless.",
      },
      { type: "text", text: ", but could not." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'And now there came to my ears a low, dull, quick sound — much such a sound as a watch makes when wrapped in cotton. I knew that sound well too. It was the beating of the old man\'s heart. It increased my fury, as the beating of a drum stimulates the soldier to courage.',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'But even now I refrained and kept still. I scarcely breathed. I held the lantern unmoved. I tried how steadily I could keep its single ray upon the eye. Meantime the hellish ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:1:tattoo`,
        word: "tattoo",
        ipa: "/tæˈtuː/",
        pos: "noun",
        translation: "ritmik vuruş",
        example: "The hellish tattoo of the heart increased.",
      },
      { type: "text", text: ' of the heart increased. It grew quicker and quicker, and louder and louder every instant. The old man\'s terror must have been extreme!' },
    ],
  },
];

const ch2B1: Paragraph[] = [
  {
    segments: [
      {
        type: "text",
        text:
          'And now a new anxiety seized me — the sound would be heard by a neighbour! The old man\'s hour had come! With a loud yell, I threw open the lantern and leaped into the room. He shrieked once — once only. In an instant I dragged him to the floor, and pulled the heavy bed over him. I then smiled gaily, to find the deed so far done. But, for many minutes, the heart beat on with a muffled sound. This, however, did not vex me; it would not be heard through the wall. At length it ceased. The old man was dead.',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'I worked hastily, but in silence. First of all, I dismembered the body. I cut off the head and the arms and the legs. I then took up three planks from the flooring of the chamber, and deposited all between the scantlings. I then replaced the boards so cleverly, so cunningly, that no human eye — not even his — could have detected anything wrong. There was nothing to wash out — no stain of any kind — no blood-spot whatever. I had been too wary for that.',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'When I had made an end of these labours, it was four o\'clock — still dark as midnight. As the bell sounded the hour, there came a knocking at the street door. I went down to open it with a light heart — for what had I now to fear? There entered three men, who introduced themselves, with perfect suavity, as officers of the police. A shriek had been heard by a neighbour during the night; suspicion of foul play had been aroused; information had been lodged at the police-office, and they had been sent to search the premises.',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'I smiled — for what had I to fear? I bade the gentlemen welcome. The shriek, I said, was my own in a dream. The old man, I mentioned, was absent in the country. I took my visitors all over the house. I bade them search — search well. I led them, at length, to his chamber. I brought chairs into the room, and desired them here to rest from their fatigues, while I myself, in the wild audacity of my perfect triumph, placed my own seat upon the very spot beneath which reposed the corpse of the victim.',
      },
    ],
  },
  {
    segments: [
      { type: "text", text: 'The officers were satisfied. My manner had convinced them. I was singularly at ease. They sat, and while I answered cheerily, they chatted of familiar things. But, before long, I felt myself getting pale and wished them gone. My head ached, and I fancied a ringing in my ears: but still they sat and still chatted. The ringing became more distinct: I talked more freely, to get rid of the feeling. But it continued and gained ' },
      {
        type: "gloss",
        id: `${BOOK_ID}:2:distinctness`,
        word: "distinctness",
        ipa: "/dɪˈstɪŋktnəs/",
        pos: "noun",
        translation: "belirginlik, netlik",
        example: "The sound gained distinctness with every second.",
      },
      { type: "text", text: " — until, at length, I found that the noise was not within my ears." },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'No doubt I now grew very pale; — but I talked more fluently, and with a heightened voice. Yet the sound increased — and what could I do? It was a low, dull, quick sound — much such a sound as a watch makes when wrapped in cotton. I gasped for breath — and yet the officers heard it not. I talked more quickly — more vehemently; but the noise steadily increased. I arose and argued about trifles, in a high key and with violent gesticulations; but the noise steadily increased.',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          'Why would they not be gone? Was it possible they heard not? Almighty God! — no, no! They heard! — they suspected! — they knew! — they were making a mockery of my horror! — this I thought, and this I think. But anything was better than this agony! Anything was more tolerable than this derision! I could bear those hypocritical smiles no longer! I felt that I must scream or die! And now — again! — hark! louder! louder! louder! louder!',
      },
    ],
  },
  {
    segments: [
      {
        type: "text",
        text:
          '"Villains!" I shrieked, "dissemble no more! I admit the deed! — tear up the planks! — here, here! — it is the beating of his hideous heart!"',
      },
    ],
  },
];

export const poeTellTaleHeart: BookContent = {
  id: BOOK_ID,
  title: "The Tell-Tale Heart",
  author: "Edgar Allan Poe",
  description:
    "An unreliable narrator insists he is sane — and offers, as proof, a confession. Two chapters: the watch and the unraveling.",
  cefrRange: "B1",
  totalChapters: 2,
  primaryCharacterId: "narrator",
  characters: {
    narrator: {
      name: "The Narrator",
      role: "Confessing — and insisting on his sanity",
      quote: "True! — nervous — very, very dreadfully nervous I had been and am.",
      portraitSrc: "",
      voicePreference: "male-us",
    },
  },
  scene: {
    caption: "An old house at midnight",
    imageSrc: images.completedSilentThames,
  },
  chapters: {
    1: {
      meta: {
        id: `${BOOK_ID}:1`,
        bookId: BOOK_ID,
        number: 1,
        title: "The Watching",
        author: "Edgar Allan Poe",
        readMinutes: 6,
        complexity: "Intermediate",
        status: "available",
      },
      paragraphsByLevel: {
        A1: ch1B1,
        A2: ch1B1,
        B1: ch1B1,
        B2: ch1B1,
        C1: ch1B1,
        C2: ch1B1,
      },
      decision: {
        question: "Should the narrator strike tonight?",
        options: [
          { id: "tonight", icon: "Sparkles", label: "Yes — the heartbeat will betray him otherwise" },
          { id: "wait", icon: "Hourglass", label: "Wait one more night to be perfectly safe" },
          { id: "abandon", icon: "DoorOpen", label: "Abandon the plan — the eye is only a fancy" },
        ],
      },
    },
    2: {
      meta: {
        id: `${BOOK_ID}:2`,
        bookId: BOOK_ID,
        number: 2,
        title: "The Hellish Tattoo",
        author: "Edgar Allan Poe",
        readMinutes: 6,
        complexity: "Intermediate",
        status: "available",
      },
      paragraphsByLevel: {
        A1: ch2B1,
        A2: ch2B1,
        B1: ch2B1,
        B2: ch2B1,
        C1: ch2B1,
        C2: ch2B1,
      },
      decision: {
        question: "Will he hold his nerve when the police arrive?",
        options: [
          { id: "calm", icon: "Sparkles", label: "Yes — his triumph is too perfect to break" },
          { id: "crack", icon: "Hourglass", label: "No — the imagined heartbeat will give him away" },
          { id: "flee", icon: "DoorOpen", label: "He will try to flee before they search the floor" },
        ],
      },
    },
  },
};
