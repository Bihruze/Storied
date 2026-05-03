/**
 * Per-chapter comprehension quizzes — three multiple-choice questions each.
 * Surfaced after the chapter and the Watson reply form, before the decision
 * point. Score is logged to the agent activity store.
 */

import type { QuizQuestion } from "./types";

export const quizzesByChapterId: Record<string, QuizQuestion[]> = {
  "sherlock-bohemia:1": [
    {
      id: "sb1-q1",
      question: "What does the visitor wear to hide his identity?",
      options: ["A black hood", "A black mask", "A long red cloak", "Tinted spectacles"],
      correctIndex: 1,
      explanation: "Holmes notes the visitor's request to wear a mask before he ever arrives.",
    },
    {
      id: "sb1-q2",
      question: "Which name does the visitor use when he first introduces himself?",
      options: ["Wilhelm", "Mr Holmes", "Count von Kramm", "Doctor Watson"],
      correctIndex: 2,
      explanation: "He admits at once that this is not his real name — a pseudonym for a Bohemian gentleman.",
    },
    {
      id: "sb1-q3",
      question: "Why does Watson try to leave the room?",
      options: [
        "He has another appointment",
        "Because the Count wants to speak to Holmes alone",
        "He is afraid of the visitor",
        "He needs to fetch tea",
      ],
      correctIndex: 1,
      explanation: "The visitor hints at total secrecy and prefers to speak alone — Watson rises to leave.",
    },
  ],
  "sherlock-bohemia:2": [
    {
      id: "sb2-q1",
      question: "Who is the masked visitor really?",
      options: [
        "The King of Holland",
        "The Grand Duke of Cassel-Felstein, future King of Bohemia",
        "A foreign merchant",
        "Mr Watson's brother",
      ],
      correctIndex: 1,
      explanation: "He reveals himself as Wilhelm Gottsreich Sigismond von Ormstein.",
    },
    {
      id: "sb2-q2",
      question: "What does Irene Adler keep that worries the King?",
      options: [
        "A diamond ring",
        "A photograph of the two of them together",
        "A signed contract",
        "A handwritten letter",
      ],
      correctIndex: 1,
      explanation: "The single photograph could end his upcoming royal marriage.",
    },
    {
      id: "sb2-q3",
      question: "Where does Miss Adler live now?",
      options: ["Warsaw", "Bohemia", "London", "Paris"],
      correctIndex: 2,
      explanation: "Briony Lodge, Serpentine Avenue, in St John's Wood.",
    },
  ],
  "sherlock-bohemia:3": [
    {
      id: "sb3-q1",
      question: "How does Holmes know Watson has been getting wet lately?",
      options: [
        "From the colour of his coat",
        "From parallel cuts on the leather of his left shoe",
        "From his damp hair",
        "From a stain on his sleeve",
      ],
      correctIndex: 1,
      explanation: "Six near-parallel cuts mark where mud was scraped from the sole.",
    },
    {
      id: "sb3-q2",
      question: "What does Holmes deduce about Watson's profession?",
      options: [
        "He is still in the army",
        "He has become a teacher",
        "He has returned to medical practice",
        "He has retired",
      ],
      correctIndex: 2,
      explanation: '"Going into harness" — back in regular practice, with iodoform on his fingers.',
    },
    {
      id: "sb3-q3",
      question: "What is THE woman to Sherlock Holmes?",
      options: [
        "Mrs Hudson",
        "Irene Adler",
        "Mary Morstan",
        "His old governess",
      ],
      correctIndex: 1,
      explanation: "She eclipses and predominates the whole of her sex, in his eyes.",
    },
  ],
  "pride-and-prejudice:1": [
    {
      id: "pp1-q1",
      question: "Why is Mrs Bennet so excited about Mr Bingley's arrival?",
      options: [
        "He owns a famous library",
        "He is a potential husband for one of her daughters",
        "He is from Bohemia",
        "He brings rare flowers",
      ],
      correctIndex: 1,
      explanation: "A single man with a good fortune must be in want of a wife — and she has five daughters.",
    },
    {
      id: "pp1-q2",
      question: "How many daughters do Mr and Mrs Bennet have?",
      options: ["Three", "Four", "Five", "Six"],
      correctIndex: 2,
      explanation: "Jane, Elizabeth, Mary, Kitty, and Lydia — listening from the next room.",
    },
    {
      id: "pp1-q3",
      question: "What does Mrs Bennet ask Mr Bennet to do?",
      options: [
        "Buy a larger house",
        "Visit Mr Bingley as soon as he comes",
        "Hire a new servant",
        "Move the family to London",
      ],
      correctIndex: 1,
      explanation: 'Until Mr Bennet visits, the Bennet women cannot themselves call on the new tenant.',
    },
  ],
  "great-gatsby:1": [
    {
      id: "gg1-q1",
      question: "Where does Nick live?",
      options: ["East Egg", "West Egg", "Manhattan", "Long Beach"],
      correctIndex: 1,
      explanation: "West Egg — the less fashionable of the two villages on the strip.",
    },
    {
      id: "gg1-q2",
      question: "What is Gatsby reaching for across the bay?",
      options: [
        "The Statue of Liberty",
        "A passing yacht",
        "A single green dock-light",
        "The moon",
      ],
      correctIndex: 2,
      explanation: "A small green light at the end of a private dock — possibly the Buchanans'.",
    },
    {
      id: "gg1-q3",
      question: "What arrives at Nick's door the next morning?",
      options: [
        "A telegram",
        "A thick yellow invitation",
        "A bouquet of flowers",
        "A newspaper article",
      ],
      correctIndex: 1,
      explanation: 'Hand-delivered. Signed: "Yours sincerely, J. Gatsby."',
    },
  ],
  "sherlock-bohemia:4": [
    {
      id: "sb4-q1",
      question: "How does Holmes get inside Briony Lodge?",
      options: [
        "He picks the lock",
        "He pretends to be hurt during a staged scuffle",
        "He pays a servant to let him in",
        "He climbs through the window",
      ],
      correctIndex: 1,
      explanation: "Disguised as a clergyman, he stages an injury and is carried inside.",
    },
    {
      id: "sb4-q2",
      question: "Why does Watson throw the smoke rocket?",
      options: [
        "To start a real fire",
        "To make Miss Adler reveal where she hides the photograph",
        "To distract the crowd outside",
        "To frighten the King",
      ],
      correctIndex: 1,
      explanation: "When she believes the house is burning, she runs to save what she values most.",
    },
    {
      id: "sb4-q3",
      question: "What happens the next morning?",
      options: [
        "Holmes recovers the photograph",
        "Miss Adler has left England with a letter for Holmes",
        "The King refuses to pay",
        "Watson finds a new clue",
      ],
      correctIndex: 1,
      explanation: 'Irene Norton, née Adler, outwits the great detective. She is "the woman".',
    },
  ],
  "pride-and-prejudice:2": [
    {
      id: "pp2-q1",
      question: "What is the company's first impression of Mr Darcy?",
      options: [
        "Suspicious — they distrust him at sight",
        "Admiring — until his manners cool their feelings",
        "Indifferent — he is unremarkable",
        "Frightened — he glares at everyone",
      ],
      correctIndex: 1,
      explanation: "For the first half-hour the company looked at him with admiration; after that, his manners cooled their feelings.",
    },
    {
      id: "pp2-q2",
      question: "How is Mr Bingley described compared to Mr Darcy at the ball?",
      options: [
        "Equally proud and disagreeable",
        "Lively, easy, and never missing a dance",
        "Serious and silent",
        "Bored and tired",
      ],
      correctIndex: 1,
      explanation: "He is a sad contrast to Darcy — lively, easy, and never misses a dance.",
    },
    {
      id: "pp2-q3",
      question: "Why is Elizabeth obliged to sit down for two dances?",
      options: [
        "She has injured her ankle",
        "Her mother forbids her from dancing",
        "There are not enough partners",
        "She is in mourning",
      ],
      correctIndex: 2,
      explanation: 'The men are too few for the women — "there were not enough partners."',
    },
  ],
  "pride-and-prejudice:3": [
    {
      id: "pp3-q1",
      question: "Why does Mr Darcy refuse to dance with Elizabeth?",
      options: [
        "He has injured his foot",
        "He calls her merely tolerable, not handsome enough to tempt him",
        "He doesn't dance with strangers",
        "He's already promised to Miss Bingley",
      ],
      correctIndex: 1,
      explanation: "His low voice carried — Elizabeth heard every word.",
    },
    {
      id: "pp3-q2",
      question: "How does Elizabeth react after overhearing Mr Darcy?",
      options: [
        "She bursts into tears",
        "She tells the story afterwards with great spirit, finding it ridiculous",
        "She demands an apology immediately",
        "She refuses to attend any further balls",
      ],
      correctIndex: 1,
      explanation: "Her lively temper delighted in anything ridiculous.",
    },
    {
      id: "pp3-q3",
      question: "Whom does Mr Bingley dance with twice?",
      options: ["Elizabeth", "Mary", "Jane Bennet", "Miss Bingley"],
      correctIndex: 2,
      explanation: "A particular distinction — Mrs Bennet is delighted.",
    },
  ],
  "great-gatsby:2": [
    {
      id: "gg2-q1",
      question: "What rumours circulate about Gatsby at the party?",
      options: [
        "That he is the Prince of Monaco",
        "That he was a German spy / killed a man — never the same in two stories",
        "That he is Daisy's brother",
        "That he owns half of Manhattan",
      ],
      correctIndex: 1,
      explanation: '"Never quite the same in two stories. That\'s how you know."',
    },
    {
      id: "gg2-q2",
      question: "Whom does Nick recognise at the edge of the dance floor?",
      options: [
        "Jay Gatsby",
        "Daisy Buchanan",
        "Jordan Baker, the golf champion",
        "Tom Buchanan",
      ],
      correctIndex: 2,
      explanation: "Tall, slender, haughty — and a known society figure.",
    },
    {
      id: "gg2-q3",
      question: "When does Nick realise the man at the table is Gatsby?",
      options: [
        "When the orchestra announces him",
        "When he says 'I'm Gatsby' almost as an afterthought",
        "When Jordan whispers it",
        "When he sees a portrait on the wall",
      ],
      correctIndex: 1,
      explanation: "Said quietly, almost casually — and the smile that follows is unforgettable.",
    },
  ],
  "alice-wonderland:2": [
    {
      id: "aw2-q1",
      question: "Where does Alice land after the long fall?",
      options: [
        "On a heap of sticks and dry leaves",
        "Directly in the loveliest garden",
        "In a pool of water",
        "Beside the White Rabbit",
      ],
      correctIndex: 0,
      explanation: 'The fall ends safely on "a heap of sticks and dry leaves."',
    },
    {
      id: "aw2-q2",
      question: "What does the small golden key on the glass table open?",
      options: [
        "All the doors in the hall",
        "Only a tiny door behind a curtain",
        "A locked drawer",
        "Nothing — it's a fake",
      ],
      correctIndex: 1,
      explanation: "Only fifteen inches high — too small for Alice to fit through at her current size.",
    },
    {
      id: "aw2-q3",
      question: 'What stops Alice from entering the garden?',
      options: [
        'The door is locked from the other side',
        'The garden disappears when she touches the door',
        'She is too large to fit through the tiny door',
        'The White Rabbit pulls her back',
      ],
      correctIndex: 2,
      explanation: '"Without my shoulders," she thinks, "my head is of very little use."',
    },
  ],
  "poe-tell-tale-heart:1": [
    {
      id: "ph1-q1",
      question: "Why does the narrator decide to kill the old man?",
      options: [
        "For his gold",
        "Because of an old insult",
        'Because of the old man\'s pale, "vulture-like" eye',
        "To protect his own family",
      ],
      correctIndex: 2,
      explanation: 'The eye haunts him: "pale blue, with a film over it."',
    },
    {
      id: "ph1-q2",
      question: "How does the narrator approach the old man's room each night?",
      options: [
        "He picks the lock and runs in quickly",
        "He turns the latch slowly and inserts a closed dark lantern",
        "He climbs through the window with a candle",
        "He kicks the door open as a test of his nerve",
      ],
      correctIndex: 1,
      explanation: "Every night for a week he eases the door open and inserts a closed dark lantern.",
    },
    {
      id: "ph1-q3",
      question: 'What does the narrator hear that "increases his fury" on the eighth night?',
      options: [
        "The old man calling for help",
        "Footsteps from the street",
        "The beating of the old man's heart, low and quick",
        "A dog barking in the alley",
      ],
      correctIndex: 2,
      explanation: 'It is "a low, dull, quick sound — much such a sound as a watch makes when wrapped in cotton."',
    },
  ],
  "poe-tell-tale-heart:2": [
    {
      id: "ph2-q1",
      question: "What does the narrator hide beneath the floorboards?",
      options: [
        "The murder weapon",
        "The dismembered body",
        "A stolen pocket-watch",
        "His own confession in writing",
      ],
      correctIndex: 1,
      explanation: "He cuts up the body and conceals it between the scantlings.",
    },
    {
      id: "ph2-q2",
      question: "Where does the narrator place his own chair when the police arrive?",
      options: [
        "Near the door, ready to flee",
        "In the kitchen, away from the bedroom",
        "Directly above the spot where the body is hidden",
        "Outside, in the street, with the officers",
      ],
      correctIndex: 2,
      explanation: 'He sits "in the wild audacity of my perfect triumph" right above the corpse.',
    },
    {
      id: "ph2-q3",
      question: "Why does the narrator finally confess?",
      options: [
        "The police find a bloodstain",
        "A neighbour testifies against him",
        "He believes he hears the dead man's heart still beating",
        "His conscience speaks at last",
      ],
      correctIndex: 2,
      explanation: 'The hellish "tattoo" grows louder until he cannot bear it.',
    },
  ],
  "alice-wonderland:3": [
    {
      id: "aw3-q1",
      question: "What does the bottle marked DRINK ME taste like?",
      options: [
        "Lemonade",
        "Cherry-tart, custard, pineapple, turkey, toffee, and buttered toast",
        "Strawberries and cream",
        "Pure water",
      ],
      correctIndex: 1,
      explanation: "An impossible mixture — Carroll's joke. Alice finishes it.",
    },
    {
      id: "aw3-q2",
      question: "How does Alice describe her own shrinking?",
      options: [
        '"Like a balloon"',
        '"Like a candle melting"',
        '"Shutting up like a telescope"',
        '"Folding into a book"',
      ],
      correctIndex: 2,
      explanation: 'A characteristic Alice metaphor — Carroll uses the same image again.',
    },
    {
      id: "aw3-q3",
      question: "Why does Alice cry after she shrinks?",
      options: [
        "She is afraid of the dark hall",
        "The key is now far above her on the table",
        "The Mouse will not speak to her",
        "She has lost the White Rabbit",
      ],
      correctIndex: 1,
      explanation: 'She can fit through the door, but the key sits on the glass table out of reach.',
    },
  ],
  "alice-wonderland:1": [
    {
      id: "aw1-q1",
      question: "What makes the White Rabbit unusual?",
      options: [
        "It can speak French",
        "It wears a waistcoat and pulls out a watch",
        "It is pink",
        "It can read books",
      ],
      correctIndex: 1,
      explanation: "Alice has never seen a rabbit with either a waistcoat-pocket or a watch.",
    },
    {
      id: "aw1-q2",
      question: "What was on the jar Alice took from a shelf?",
      options: ["STRAWBERRY JAM", "ORANGE MARMALADE", "HONEY", "PEPPERS"],
      correctIndex: 1,
      explanation: "Empty, to her great disappointment.",
    },
    {
      id: "aw1-q3",
      question: "Why doesn't Alice drop the empty jar?",
      options: [
        "She's afraid of the noise",
        "It might kill somebody below",
        "She wants to keep it",
        "She forgets she's holding it",
      ],
      correctIndex: 1,
      explanation: "She manages to put it into one of the cupboards as she falls past it.",
    },
  ],
};

export function getChapterQuiz(chapterId: string): QuizQuestion[] | null {
  return quizzesByChapterId[chapterId] ?? null;
}
