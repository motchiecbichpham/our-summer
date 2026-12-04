// Every AI lesson's activity (English) and a set of states for each, shared by the server and client rule tests
// (`check.test.ts`, `aiRules.contract.test.ts`) so both sides run the same cases. Mirrors the seed
// (server/db/seeds/042_ai-basics.sql); `aiBasics.integration.test.ts` checks the seed still matches.
import { type AiActivity, type AiState } from '../types/aiBasics.js'

export const AI_ACTIVITIES: Record<string, AiActivity> = 
{
  "is-it-ai": {
    mode: "sort",
    bins: [
      {
        id: "rules",
        label: "Follows fixed rules"
      },
      {
        id: "learned",
        label: "Learned from examples"
      }
    ],
    cards: [
      {
        id: "calculator",
        emoji: "🧮",
        bin: "rules",
        label: "A calculator adding 2 + 2",
        why: "A calculator follows steps a person wrote. It gives the same answer every time and never learns."
      },
      {
        id: "alarm",
        emoji: "⏰",
        bin: "rules",
        label: "An alarm clock ringing at 7:00",
        why: "The alarm rings because of one fixed rule: “at 7:00, ring”. It learned nothing."
      },
      {
        id: "traffic-lights",
        emoji: "🚦",
        bin: "rules",
        label: "Traffic lights changing on a timer",
        why: "A timer switches the lights after a set number of seconds. That is a rule, not learning."
      },
      {
        id: "vending-machine",
        emoji: "🥤",
        bin: "rules",
        label: "A vending machine giving a drink for coins",
        why: "“Enough coins in, drink out” is a fixed rule the maker built in."
      },
      {
        id: "spam-filter",
        emoji: "📧",
        bin: "learned",
        label: "An email app moving junk mail to Spam",
        why: "The spam filter learned what junk looks like from millions of emails that people marked as spam."
      },
      {
        id: "face-finder",
        emoji: "📷",
        bin: "learned",
        label: "A phone camera finding faces in a photo",
        why: "Nobody can write a rule for every face. The camera learned faces from huge numbers of example photos."
      },
      {
        id: "video-picks",
        emoji: "▶️",
        bin: "learned",
        label: "A video app choosing what to show you next",
        why: "It learned from what millions of people watched, skipped and liked, and keeps learning from you."
      },
      {
        id: "translator",
        emoji: "🌐",
        bin: "learned",
        label: "An app translating a sentence into another language",
        why: "It learned from millions of texts that people had already translated, not from a list of rules."
      }
    ]
  },
  "exact-instructions": {
    mode: "sequence",
    steps: [
      {
        id: "open-drawer",
        needs: [],
        label: "Open the drawer",
        fail: "I can’t open the drawer."
      },
      {
        id: "take-knife",
        needs: [
          "open-drawer"
        ],
        label: "Take out the knife",
        fail: "I can’t take the knife: the drawer is still closed."
      },
      {
        id: "open-bag",
        needs: [],
        label: "Open the bread bag",
        fail: "I can’t open the bag."
      },
      {
        id: "take-bread",
        needs: [
          "open-bag"
        ],
        label: "Take out two slices of bread",
        fail: "I can’t take the bread: the bag is still closed."
      },
      {
        id: "open-jar",
        needs: [],
        label: "Open the jam jar",
        fail: "I can’t open the jar."
      },
      {
        id: "spread-jam",
        needs: [
          "take-knife",
          "take-bread",
          "open-jar"
        ],
        label: "Spread jam on one slice",
        fail: "I can’t spread jam: I need the knife, the bread and an open jar first."
      },
      {
        id: "top-slice",
        needs: [
          "spread-jam"
        ],
        label: "Put the other slice on top",
        fail: "I can’t close the sandwich: there’s no jam on the bread yet."
      }
    ],
    goal: [
      "open-drawer",
      "take-knife",
      "open-bag",
      "take-bread",
      "open-jar",
      "spread-jam",
      "top-slice"
    ],
    unfinished: "I did every step you gave me, but the sandwich isn’t finished. Some steps are missing.",
    success: "Done! One jam sandwich, made exactly as you said."
  },
  "learning-from-examples": {
    mode: "train",
    classes: [
      {
        id: "blip",
        emoji: "✴️",
        label: "Blip"
      },
      {
        id: "blop",
        emoji: "🟢",
        label: "Blop"
      }
    ],
    examples: [
      {
        id: "blip-small",
        emoji: "✴️",
        answer: "blip",
        features: [9, 2],
        label: "Small blip, 9 spikes"
      },
      {
        id: "blip-big",
        emoji: "✴️",
        answer: "blip",
        features: [7, 8],
        label: "Big blip, 7 spikes"
      },
      {
        id: "blip-medium",
        emoji: "✴️",
        answer: "blip",
        features: [8, 5],
        label: "Medium blip, 8 spikes"
      },
      {
        id: "blip-giant",
        emoji: "✴️",
        answer: "blip",
        features: [10, 9],
        label: "Giant blip, 10 spikes"
      },
      {
        id: "blip-tiny",
        emoji: "✴️",
        answer: "blip",
        features: [6, 1],
        label: "Tiny blip, 6 spikes"
      },
      {
        id: "blop-big",
        emoji: "🟢",
        answer: "blop",
        features: [1, 8],
        label: "Big blop, 1 spike"
      },
      {
        id: "blop-small",
        emoji: "🟢",
        answer: "blop",
        features: [2, 2],
        label: "Small blop, 2 spikes"
      },
      {
        id: "blop-medium",
        emoji: "🟢",
        answer: "blop",
        features: [0, 5],
        label: "Medium blop, no spikes"
      },
      {
        id: "blop-giant",
        emoji: "🟢",
        answer: "blop",
        features: [3, 9],
        label: "Giant blop, 3 spikes"
      },
      {
        id: "blop-tiny",
        emoji: "🟢",
        answer: "blop",
        features: [1, 1],
        label: "Tiny blop, 1 spike"
      }
    ],
    tests: [
      {
        id: "test-1",
        emoji: "✴️",
        answer: "blip",
        features: [8, 1],
        label: "Tiny shape, 8 spikes"
      },
      {
        id: "test-2",
        emoji: "✴️",
        answer: "blip",
        features: [9, 9],
        label: "Giant shape, 9 spikes"
      },
      {
        id: "test-3",
        emoji: "✴️",
        answer: "blip",
        features: [6, 6],
        label: "Medium shape, 6 spikes"
      },
      {
        id: "test-4",
        emoji: "✴️",
        answer: "blip",
        features: [7, 3],
        label: "Small shape, 7 spikes"
      },
      {
        id: "test-5",
        emoji: "🟢",
        answer: "blop",
        features: [2, 8],
        label: "Big shape, 2 spikes"
      },
      {
        id: "test-6",
        emoji: "🟢",
        answer: "blop",
        features: [1, 4],
        label: "Medium shape, 1 spike"
      },
      {
        id: "test-7",
        emoji: "🟢",
        answer: "blop",
        features: [0, 9],
        label: "Giant shape, no spikes"
      },
      {
        id: "test-8",
        emoji: "🟢",
        answer: "blop",
        features: [3, 2],
        label: "Small shape, 3 spikes"
      }
    ],
    start: [],
    target: 8
  },
  "data-is-food": {
    mode: "train",
    classes: [
      {
        id: "apple",
        emoji: "🍎",
        label: "Apple"
      },
      {
        id: "tomato",
        emoji: "🍅",
        label: "Tomato"
      },
      {
        id: "orange",
        emoji: "🍊",
        label: "Orange"
      }
    ],
    examples: [
      {
        id: "tomato-round",
        emoji: "🍅",
        answer: "tomato",
        features: [9, 1, 2, 8],
        label: "Round tomato with a green top"
      },
      {
        id: "tomato-cherry",
        emoji: "🍅",
        answer: "tomato",
        features: [10, 1, 1, 7],
        label: "Cherry tomato"
      },
      {
        id: "orange-big",
        emoji: "🍊",
        answer: "orange",
        features: [2, 9, 1, 1],
        label: "Big orange"
      },
      {
        id: "apple-red",
        emoji: "🍎",
        answer: "apple",
        features: [8, 1, 2, 2],
        label: "Shiny red apple"
      },
      {
        id: "apple-dark",
        emoji: "🍎",
        answer: "apple",
        features: [10, 0, 1, 1],
        label: "Dark red apple"
      },
      {
        id: "apple-green",
        emoji: "🍏",
        answer: "apple",
        features: [1, 1, 9, 2],
        label: "Green apple"
      },
      {
        id: "apple-yellow",
        emoji: "🍏",
        answer: "apple",
        features: [2, 3, 6, 2],
        label: "Yellow-green apple"
      },
      {
        id: "apple-striped",
        emoji: "🍎",
        answer: "apple",
        features: [6, 3, 4, 2],
        label: "Red and green striped apple"
      },
      {
        id: "tomato-green",
        emoji: "🍅",
        answer: "tomato",
        features: [2, 1, 9, 8],
        label: "Green tomato"
      },
      {
        id: "tomato-orange",
        emoji: "🍅",
        answer: "tomato",
        features: [4, 8, 1, 7],
        label: "Orange tomato"
      },
      {
        id: "orange-small",
        emoji: "🍊",
        answer: "orange",
        features: [1, 10, 2, 1],
        label: "Small mandarin"
      },
      {
        id: "orange-leaf",
        emoji: "🍊",
        answer: "orange",
        features: [1, 8, 3, 5],
        label: "Orange with a leaf"
      }
    ],
    tests: [
      {
        id: "test-apple-1",
        emoji: "🍎",
        answer: "apple",
        features: [9, 1, 1, 1],
        label: "A red apple"
      },
      {
        id: "test-apple-2",
        emoji: "🍎",
        answer: "apple",
        features: [7, 2, 3, 2],
        label: "A pinkish apple"
      },
      {
        id: "test-apple-3",
        emoji: "🍏",
        answer: "apple",
        features: [1, 2, 8, 2],
        label: "A green apple"
      },
      {
        id: "test-apple-4",
        emoji: "🍏",
        answer: "apple",
        features: [3, 3, 6, 1],
        label: "A yellow apple"
      },
      {
        id: "test-tomato-1",
        emoji: "🍅",
        answer: "tomato",
        features: [9, 1, 1, 8],
        label: "A tomato on the vine"
      },
      {
        id: "test-tomato-2",
        emoji: "🍅",
        answer: "tomato",
        features: [10, 2, 2, 7],
        label: "A big red tomato"
      },
      {
        id: "test-tomato-3",
        emoji: "🍅",
        answer: "tomato",
        features: [3, 1, 8, 7],
        label: "An unripe green tomato"
      },
      {
        id: "test-orange-1",
        emoji: "🍊",
        answer: "orange",
        features: [2, 9, 2, 1],
        label: "An orange"
      },
      {
        id: "test-orange-2",
        emoji: "🍊",
        answer: "orange",
        features: [1, 10, 1, 2],
        label: "A clementine"
      },
      {
        id: "test-orange-3",
        emoji: "🍊",
        answer: "orange",
        features: [2, 8, 3, 4],
        label: "An orange with a stalk"
      }
    ],
    start: [
      "tomato-round",
      "tomato-cherry",
      "orange-big"
    ],
    target: 8
  },
  "when-ai-gets-it-wrong": {
    mode: "train",
    classes: [
      {
        id: "cat",
        emoji: "🐱",
        label: "Cat"
      },
      {
        id: "dog",
        emoji: "🐶",
        label: "Dog"
      }
    ],
    examples: [
      {
        id: "cat-orange-1",
        emoji: "🐈",
        answer: "cat",
        features: [4, 9, 3, 2],
        label: "Orange cat"
      },
      {
        id: "cat-orange-2",
        emoji: "🐈",
        answer: "cat",
        features: [5, 8, 4, 2],
        label: "Fluffy orange cat"
      },
      {
        id: "cat-orange-3",
        emoji: "🐈",
        answer: "cat",
        features: [3, 9, 3, 3],
        label: "Orange kitten"
      },
      {
        id: "dog-black-1",
        emoji: "🐕",
        answer: "dog",
        features: [18, 3, 6, 7],
        label: "Black dog"
      },
      {
        id: "dog-black-2",
        emoji: "🐕",
        answer: "dog",
        features: [19, 4, 7, 6],
        label: "Big black dog"
      },
      {
        id: "dog-brown",
        emoji: "🐕",
        answer: "dog",
        features: [10, 3, 7, 8],
        label: "Brown dog"
      },
      {
        id: "cat-black-1",
        emoji: "🐈‍⬛",
        answer: "cat",
        features: [18, 9, 3, 2],
        label: "Black cat"
      },
      {
        id: "cat-black-2",
        emoji: "🐈‍⬛",
        answer: "cat",
        features: [17, 8, 4, 3],
        label: "Black kitten"
      },
      {
        id: "cat-white",
        emoji: "🐈",
        answer: "cat",
        features: [0, 9, 3, 2],
        label: "White cat"
      },
      {
        id: "dog-white",
        emoji: "🐕",
        answer: "dog",
        features: [1, 4, 6, 7],
        label: "White dog"
      }
    ],
    tests: [
      {
        id: "test-cat-orange",
        emoji: "🐈",
        answer: "cat",
        features: [4, 8, 3, 2],
        label: "An orange cat"
      },
      {
        id: "test-cat-black-1",
        emoji: "🐈‍⬛",
        answer: "cat",
        features: [18, 9, 4, 2],
        label: "A black cat"
      },
      {
        id: "test-cat-black-2",
        emoji: "🐈‍⬛",
        answer: "cat",
        features: [19, 8, 3, 3],
        label: "A black cat on a wall"
      },
      {
        id: "test-cat-white",
        emoji: "🐈",
        answer: "cat",
        features: [1, 9, 3, 2],
        label: "A white cat"
      },
      {
        id: "test-dog-brown",
        emoji: "🐕",
        answer: "dog",
        features: [11, 4, 6, 7],
        label: "A brown dog"
      },
      {
        id: "test-dog-black",
        emoji: "🐕",
        answer: "dog",
        features: [18, 4, 6, 8],
        label: "A black dog"
      }
    ],
    start: [
      "cat-orange-1",
      "cat-orange-2",
      "cat-orange-3",
      "dog-black-1",
      "dog-black-2",
      "dog-brown"
    ],
    target: 6
  },
  "patterns-everywhere": {
    mode: "pixels",
    width: 8,
    height: 8,
    target: "0110011011111111111111111111111101111110001111000001100000000000"
  },
  "guess-the-next-word": {
    mode: "next-word",
    words: [
      {
        id: "the-dog",
        text: "The dog"
      },
      {
        id: "barks",
        text: "barks"
      },
      {
        id: "runs",
        text: "runs"
      },
      {
        id: "sings",
        text: "sings"
      },
      {
        id: "loudly",
        text: "loudly"
      },
      {
        id: "at-night",
        text: "at night"
      },
      {
        id: "in-french",
        text: "in French"
      },
      {
        id: "in-the-park",
        text: "in the park"
      },
      {
        id: "fast",
        text: "fast"
      },
      {
        id: "backwards",
        text: "backwards"
      },
      {
        id: "softly",
        text: "softly"
      },
      {
        id: "in-the-shower",
        text: "in the shower"
      },
      {
        id: "opera",
        text: "opera"
      },
      {
        id: "my-cat",
        text: "My cat"
      },
      {
        id: "sleeps",
        text: "sleeps"
      },
      {
        id: "purrs",
        text: "purrs"
      },
      {
        id: "drives-a-bus",
        text: "drives a bus"
      },
      {
        id: "to-school",
        text: "to school"
      },
      {
        id: "slowly",
        text: "slowly"
      },
      {
        id: "to-mars",
        text: "to Mars"
      }
    ],
    table: [
      {
        word: "the-dog",
        next: [
          {
            word: "barks",
            percent: 54
          },
          {
            word: "runs",
            percent: 32
          },
          {
            word: "sings",
            percent: 3
          }
        ]
      },
      {
        word: "barks",
        next: [
          {
            word: "loudly",
            percent: 47
          },
          {
            word: "at-night",
            percent: 38
          },
          {
            word: "in-french",
            percent: 2
          }
        ]
      },
      {
        word: "runs",
        next: [
          {
            word: "in-the-park",
            percent: 51
          },
          {
            word: "fast",
            percent: 36
          },
          {
            word: "backwards",
            percent: 4
          }
        ]
      },
      {
        word: "sings",
        next: [
          {
            word: "softly",
            percent: 41
          },
          {
            word: "in-the-shower",
            percent: 30
          },
          {
            word: "opera",
            percent: 6
          }
        ]
      },
      {
        word: "my-cat",
        next: [
          {
            word: "sleeps",
            percent: 61
          },
          {
            word: "purrs",
            percent: 28
          },
          {
            word: "drives-a-bus",
            percent: 1
          }
        ]
      },
      {
        word: "drives-a-bus",
        next: [
          {
            word: "to-school",
            percent: 58
          },
          {
            word: "slowly",
            percent: 31
          },
          {
            word: "to-mars",
            percent: 2
          }
        ]
      }
    ],
    sentences: [
      {
        id: "likely",
        kind: "likely",
        start: "the-dog",
        length: 2
      },
      {
        id: "unlikely",
        kind: "unlikely",
        start: "my-cat",
        length: 2
      }
    ]
  },
  "is-it-real": {
    mode: "sort",
    bins: [
      {
        id: "person",
        label: "Made by a person"
      },
      {
        id: "ai",
        label: "Probably made by AI"
      }
    ],
    cards: [
      {
        id: "six-fingers",
        emoji: "🖐️",
        bin: "ai",
        label: "Drawing of a photo: a hand with six fingers",
        why: "Extra or melted fingers are a common clue of an AI-made picture."
      },
      {
        id: "squiggle-sign",
        emoji: "🪧",
        bin: "ai",
        label: "A shop sign whose letters turn into squiggles",
        why: "AI pictures often mix up writing. Real signs have real words."
      },
      {
        id: "no-source",
        emoji: "📰",
        bin: "ai",
        label: "A shocking “news” post with no author, no date and no source",
        why: "No source is a warning sign: fake and AI-made stories often hide where they come from."
      },
      {
        id: "plastic-skin",
        emoji: "🧑",
        bin: "ai",
        label: "A portrait with plastic-looking skin and earrings that don’t match",
        why: "Too-perfect skin and details that don’t match are common AI clues."
      },
      {
        id: "class-photo",
        emoji: "🚌",
        bin: "person",
        label: "A class trip photo with the date, the school and who took it",
        why: "A clear source and details you can check are good signs of a real photo."
      },
      {
        id: "sketch",
        emoji: "✏️",
        bin: "person",
        label: "A sketch with crossed-out lines and the artist’s signature",
        why: "Crossed-out lines show a person working step by step, and the artist signed it."
      },
      {
        id: "named-report",
        emoji: "🗞️",
        bin: "person",
        label: "A news report that names the reporter and links to its sources",
        why: "A named reporter and sources you can open let you check the story."
      },
      {
        id: "birthday-blur",
        emoji: "🎂",
        bin: "person",
        label: "A blurry birthday photo from your aunt’s phone",
        why: "You know who took it and where. Blurry doesn’t mean fake."
      }
    ]
  },
  "ai-and-me": {
    mode: "sort",
    bins: [
      {
        id: "ok",
        label: "OK to do"
      },
      {
        id: "never",
        label: "Never share"
      },
      {
        id: "ask",
        label: "Ask an adult first"
      }
    ],
    cards: [
      {
        id: "panda-facts",
        emoji: "🐼",
        bin: "ok",
        label: "Asking a chatbot for fun facts about pandas",
        why: "Asking about a topic shares nothing personal. Just check the facts somewhere else too."
      },
      {
        id: "maths-help",
        emoji: "📚",
        bin: "ok",
        label: "Asking AI to explain a maths idea you don’t get",
        why: "Using AI to understand is fine. Do the work yourself and check what it says."
      },
      {
        id: "home-address",
        emoji: "🏠",
        bin: "never",
        label: "Typing your home address",
        why: "What you type can be stored and seen by others. Your address shows where you live."
      },
      {
        id: "password",
        emoji: "🔑",
        bin: "never",
        label: "Typing your password",
        why: "A password is for you only. No app or chatbot ever needs it in a chat."
      },
      {
        id: "school-class",
        emoji: "🏫",
        bin: "never",
        label: "Typing your full name, school and class",
        why: "Together these say exactly where to find you. Keep them private."
      },
      {
        id: "face-photo",
        emoji: "🤳",
        bin: "ask",
        label: "Uploading a photo of your face to make an avatar",
        why: "A face photo is personal data. An adult can help you check where it goes."
      },
      {
        id: "new-app",
        emoji: "📱",
        bin: "ask",
        label: "Signing up for a new AI app",
        why: "Many apps have an age limit and collect data. Check with an adult first."
      },
      {
        id: "feeling-sad",
        emoji: "😟",
        bin: "ask",
        label: "Telling a chatbot you feel sad and alone",
        why: "A chatbot can’t care for you like a person. Talk to an adult you trust too."
      }
    ]
  }
}

export type AiCase = {
  slug: string
  name: string
  state: AiState
  /** `stateProblem`'s answer: null, or a part of its message. */
  problem: string | null
  errors: string[]
  done: boolean
  progress: { done: number; total: number }
}

const sort = (placed: [string, string][]): AiState => ({ mode: 'sort', placed: placed.map(([card, bin]) => ({ card, bin })) })
const IS_IT_AI_RIGHT: [string, string][] = [
  ['calculator', 'rules'], ['alarm', 'rules'], ['traffic-lights', 'rules'], ['vending-machine', 'rules'],
  ['spam-filter', 'learned'], ['face-finder', 'learned'], ['video-picks', 'learned'], ['translator', 'learned'],
]
const SANDWICH = ['open-drawer', 'take-knife', 'open-bag', 'take-bread', 'open-jar', 'spread-jam', 'top-slice']
const NO_KNIFE = ['open-bag', 'take-bread', 'open-jar', 'spread-jam']
const BLIPS_AND_BLOPS = [
  'blip-small', 'blip-big', 'blip-medium', 'blip-giant', 'blip-tiny', 'blop-big', 'blop-small', 'blop-medium', 'blop-giant', 'blop-tiny',
]
const FRUIT_START = ['tomato-round', 'tomato-cherry', 'orange-big']
const PETS_START = ['cat-orange-1', 'cat-orange-2', 'cat-orange-3', 'dog-black-1', 'dog-black-2', 'dog-brown']
const HEART = (AI_ACTIVITIES['patterns-everywhere'] as { target: string }).target
const EMPTY_GRID = '0'.repeat(64)

export const AI_CASES: AiCase[] = [
  { slug: 'is-it-ai', name: 'nothing sorted', state: sort([]), problem: null, errors: [], done: false, progress: { done: 0, total: 8 } },
  {
    slug: 'is-it-ai',
    name: 'a calculator in the wrong bin',
    state: sort([['calculator', 'learned'], ['spam-filter', 'learned']]),
    problem: null,
    errors: ['sort:calculator:learned'],
    done: false,
    progress: { done: 1, total: 8 },
  },
  { slug: 'is-it-ai', name: 'every card right', state: sort(IS_IT_AI_RIGHT), problem: null, errors: [], done: true, progress: { done: 8, total: 8 } },
  {
    slug: 'is-it-ai',
    name: 'every card placed, one wrong',
    state: sort([...IS_IT_AI_RIGHT.slice(1), ['calculator', 'learned']]),
    problem: null,
    errors: ['sort:calculator:learned'],
    done: false,
    progress: { done: 7, total: 8 },
  },
  { slug: 'is-it-ai', name: 'an unknown bin', state: sort([['calculator', 'maybe']]), problem: 'Unknown bin', errors: ['sort:calculator:maybe'], done: false, progress: { done: 0, total: 8 } },
  { slug: 'is-it-ai', name: 'a card placed twice', state: sort([['alarm', 'rules'], ['alarm', 'learned']]), problem: 'twice', errors: ['sort:alarm:learned'], done: false, progress: { done: 1, total: 8 } },
  {
    slug: 'is-it-real',
    name: 'the clue cards sorted right',
    state: sort([
      ['six-fingers', 'ai'], ['squiggle-sign', 'ai'], ['no-source', 'ai'], ['plastic-skin', 'ai'],
      ['class-photo', 'person'], ['sketch', 'person'], ['named-report', 'person'], ['birthday-blur', 'person'],
    ]),
    problem: null,
    errors: [],
    done: true,
    progress: { done: 8, total: 8 },
  },
  {
    slug: 'ai-and-me',
    name: 'a password marked OK',
    state: sort([['password', 'ok'], ['home-address', 'never'], ['feeling-sad', 'ask']]),
    problem: null,
    errors: ['sort:password:ok'],
    done: false,
    progress: { done: 2, total: 8 },
  },
  {
    slug: 'exact-instructions',
    name: 'a program not run yet',
    state: { mode: 'sequence', program: SANDWICH, runs: [] },
    problem: null,
    errors: [],
    done: false,
    progress: { done: 0, total: 7 },
  },
  {
    slug: 'exact-instructions',
    name: 'a run with no knife, then a full run',
    state: { mode: 'sequence', program: SANDWICH, runs: [NO_KNIFE, SANDWICH] },
    problem: null,
    errors: ['run:1'],
    done: true,
    progress: { done: 7, total: 7 },
  },
  {
    slug: 'exact-instructions',
    name: 'a run that stops at the jam',
    state: { mode: 'sequence', program: NO_KNIFE, runs: [NO_KNIFE] },
    problem: null,
    errors: ['run:1'],
    done: false,
    progress: { done: 3, total: 7 },
  },
  {
    slug: 'exact-instructions',
    name: 'a run that plays every step it has but stops short',
    state: { mode: 'sequence', program: ['open-drawer', 'take-knife'], runs: [['open-drawer', 'take-knife']] },
    problem: null,
    errors: ['run:1'],
    done: false,
    progress: { done: 2, total: 7 },
  },
  {
    slug: 'exact-instructions',
    name: 'an unknown step',
    state: { mode: 'sequence', program: ['make-tea'], runs: [] },
    problem: 'Unknown step',
    errors: [],
    done: false,
    progress: { done: 0, total: 7 },
  },
  {
    slug: 'learning-from-examples',
    name: 'nothing trained',
    state: { mode: 'train', training: [], tests: [] },
    problem: null,
    errors: [],
    done: false,
    progress: { done: 0, total: 8 },
  },
  {
    slug: 'learning-from-examples',
    name: 'one tiny blip and one giant blop',
    state: { mode: 'train', training: ['blip-tiny', 'blop-giant'], tests: [['blip-tiny', 'blop-giant']] },
    problem: null,
    errors: [],
    done: false,
    progress: { done: 5, total: 8 },
  },
  {
    slug: 'learning-from-examples',
    name: 'every example',
    state: { mode: 'train', training: BLIPS_AND_BLOPS, tests: [['blip-tiny', 'blop-giant'], BLIPS_AND_BLOPS] },
    problem: null,
    errors: [],
    done: true,
    progress: { done: 8, total: 8 },
  },
  {
    slug: 'learning-from-examples',
    name: 'an empty test',
    state: { mode: 'train', training: [], tests: [[]] },
    problem: 'at least 1',
    errors: [],
    done: false,
    progress: { done: 0, total: 8 },
  },
  {
    slug: 'data-is-food',
    name: 'the 3 starting examples, tested',
    state: { mode: 'train', training: FRUIT_START, tests: [FRUIT_START] },
    problem: null,
    errors: [],
    done: false,
    progress: { done: 6, total: 8 },
  },
  {
    slug: 'data-is-food',
    name: 'apples added',
    state: { mode: 'train', training: [...FRUIT_START, 'apple-red', 'apple-green'], tests: [FRUIT_START, [...FRUIT_START, 'apple-red', 'apple-green']] },
    problem: null,
    errors: [],
    done: true,
    progress: { done: 8, total: 8 },
  },
  {
    slug: 'when-ai-gets-it-wrong',
    name: 'the lopsided pets, tested',
    state: { mode: 'train', training: PETS_START, tests: [PETS_START] },
    problem: null,
    errors: [],
    done: false,
    progress: { done: 4, total: 6 },
  },
  {
    slug: 'when-ai-gets-it-wrong',
    name: 'a black cat added',
    state: { mode: 'train', training: [...PETS_START, 'cat-black-1'], tests: [[...PETS_START, 'cat-black-1']] },
    problem: null,
    errors: [],
    done: true,
    progress: { done: 6, total: 6 },
  },
  {
    slug: 'patterns-everywhere',
    name: 'an empty grid, checked',
    state: { mode: 'pixels', grid: EMPTY_GRID, checks: [EMPTY_GRID] },
    problem: null,
    errors: ['check:1'],
    done: false,
    progress: { done: 1, total: 8 },
  },
  {
    slug: 'patterns-everywhere',
    name: 'the heart, checked after a wrong check',
    state: { mode: 'pixels', grid: HEART, checks: [EMPTY_GRID, HEART] },
    problem: null,
    errors: ['check:1'],
    done: true,
    progress: { done: 8, total: 8 },
  },
  {
    slug: 'patterns-everywhere',
    name: 'the heart painted but not checked',
    state: { mode: 'pixels', grid: HEART, checks: [] },
    problem: null,
    errors: [],
    done: false,
    progress: { done: 8, total: 8 },
  },
  {
    slug: 'patterns-everywhere',
    name: 'a grid of the wrong size',
    state: { mode: 'pixels', grid: '0101', checks: [] },
    problem: '64 cells',
    errors: [],
    done: false,
    progress: { done: 0, total: 8 },
  },
  {
    slug: 'guess-the-next-word',
    name: 'nothing picked',
    state: { mode: 'next-word', sentences: [{ sentence: 'likely', words: [] }, { sentence: 'unlikely', words: [] }] },
    problem: null,
    errors: [],
    done: false,
    progress: { done: 0, total: 4 },
  },
  {
    slug: 'guess-the-next-word',
    name: 'both sentences complete',
    state: {
      mode: 'next-word',
      sentences: [{ sentence: 'likely', words: ['runs', 'backwards'] }, { sentence: 'unlikely', words: ['drives-a-bus', 'to-mars'] }],
    },
    problem: null,
    errors: [],
    done: true,
    progress: { done: 4, total: 4 },
  },
  {
    slug: 'guess-the-next-word',
    name: 'a likely word in the unlikely sentence',
    state: { mode: 'next-word', sentences: [{ sentence: 'unlikely', words: ['sleeps'] }] },
    problem: 'least likely',
    errors: [],
    done: false,
    progress: { done: 1, total: 4 },
  },
  {
    slug: 'guess-the-next-word',
    name: 'a word the machine never offered',
    state: { mode: 'next-word', sentences: [{ sentence: 'likely', words: ['to-mars'] }] },
    problem: 'Not one of',
    errors: [],
    done: false,
    progress: { done: 1, total: 4 },
  },
]
