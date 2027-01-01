// One lesson's activity for each mode (English; two for Train) and a set of states for each, shared by the server and
// client rule tests (`check.test.ts`, `aiRules.contract.test.ts`) so both sides run the same cases. Mirrors the seeds
// (server/db/seeds/045_ai-secondary.sql, 046_ai-high-school.sql); `aiBasics.integration.test.ts` checks they match.
import { type AiActivity, type AiState } from '../types/aiBasics.js'

export const AI_ACTIVITIES: Record<string, AiActivity> = {
  "what-can-ai-do": {
    mode: "sort",
    bins: [
      {
        id: "can",
        label: "AI can do this",
        means: "It follows a pattern, and a slip does little harm"
      },
      {
        id: "cannot",
        label: "AI can’t do this",
        means: "It needs feelings, or reading minds"
      },
      {
        id: "partly",
        label: "Partly: a person must check",
        means: "AI can try, but it often misses the real meaning"
      }
    ],
    cards: [
      {
        id: "new-animal",
        emoji: "🦄",
        bin: "can",
        label: "Draw an animal that doesn’t exist",
        why: "It mixes patterns from many pictures into a new one."
      },
      {
        id: "speech-text",
        emoji: "🎙️",
        bin: "can",
        label: "Turn speech into written words",
        why: "It learned from many hours of recorded speech. It still slips sometimes."
      },
      {
        id: "fake-news",
        emoji: "📰",
        bin: "partly",
        label: "Spot false news",
        why: "It can flag suspicious posts, but it misses some and blames true ones."
      },
      {
        id: "dream",
        emoji: "💤",
        bin: "cannot",
        label: "Have a dream at night",
        why: "A program doesn’t sleep and has no inner life to dream about."
      },
      {
        id: "read-mind",
        emoji: "🧠",
        bin: "cannot",
        label: "Know what you are thinking right now",
        why: "It can guess from what you typed or clicked, but it can’t see your thoughts."
      },
      {
        id: "translate-poem",
        emoji: "🌍",
        bin: "partly",
        label: "Translate a poem",
        why: "It gets the words, but rhythm and double meanings often get lost."
      },
      {
        id: "care",
        emoji: "❤️",
        bin: "cannot",
        label: "Really care how you feel",
        why: "It can write kind words, but there is no feeling behind them."
      },
      {
        id: "mood-text",
        emoji: "😊",
        bin: "partly",
        label: "Tell if a message is happy or angry",
        why: "It reads the words but often misses jokes and sarcasm."
      }
    ]
  },
  "feed-the-machine": {
    mode: "train",
    classes: [
      {
        id: "ripe",
        emoji: "🥭",
        label: "Ripe"
      },
      {
        id: "unripe",
        emoji: "🟢",
        label: "Not ripe"
      }
    ],
    examples: [
      {
        id: "ripe-yellow",
        emoji: "🥭",
        answer: "ripe",
        features: [
          9,
          8
        ],
        label: "Yellow, soft"
      },
      {
        id: "ripe-gold",
        emoji: "🥭",
        answer: "ripe",
        features: [
          8,
          7
        ],
        label: "Golden, soft"
      },
      {
        id: "hard-green",
        emoji: "🟢",
        answer: "unripe",
        features: [
          1,
          1
        ],
        label: "Green, hard"
      },
      {
        id: "ripe-orange",
        emoji: "🥭",
        answer: "ripe",
        features: [
          10,
          8
        ],
        label: "Orange, soft"
      },
      {
        id: "hard-green-small",
        emoji: "🟢",
        answer: "unripe",
        features: [
          2,
          1
        ],
        label: "Small, green, hard"
      },
      {
        id: "ripe-green",
        emoji: "🍏",
        answer: "ripe",
        features: [
          2,
          8
        ],
        label: "Green skin, soft"
      },
      {
        id: "hard-yellow",
        emoji: "🟡",
        answer: "unripe",
        features: [
          7,
          1
        ],
        label: "Yellow skin, hard"
      }
    ],
    tests: [
      {
        id: "new-ripe-1",
        emoji: "🥭",
        answer: "ripe",
        features: [
          9,
          9
        ],
        label: "Bright yellow, very soft"
      },
      {
        id: "new-hard-3",
        emoji: "🟢",
        answer: "unripe",
        features: [
          0,
          1
        ],
        label: "Dark green, hard"
      },
      {
        id: "new-ripe-2",
        emoji: "🥭",
        answer: "ripe",
        features: [
          8,
          8
        ],
        label: "Yellow, soft, with spots"
      },
      {
        id: "new-green-ripe-1",
        emoji: "🍏",
        answer: "ripe",
        features: [
          1,
          7
        ],
        label: "Green, soft, sweet smell"
      },
      {
        id: "new-yellow-hard-1",
        emoji: "🟡",
        answer: "unripe",
        features: [
          7,
          2
        ],
        label: "Yellow but hard"
      },
      {
        id: "new-hard-2",
        emoji: "🟢",
        answer: "unripe",
        features: [
          2,
          2
        ],
        label: "Green, hard, long"
      },
      {
        id: "new-hard-1",
        emoji: "🟢",
        answer: "unripe",
        features: [
          1,
          2
        ],
        label: "Green, hard, tiny"
      },
      {
        id: "new-yellow-hard-2",
        emoji: "🟡",
        answer: "unripe",
        features: [
          8,
          3
        ],
        label: "Yellow, hard, heavy"
      },
      {
        id: "new-ripe-3",
        emoji: "🥭",
        answer: "ripe",
        features: [
          10,
          7
        ],
        label: "Deep orange, soft"
      },
      {
        id: "new-green-ripe-2",
        emoji: "🍏",
        answer: "ripe",
        features: [
          2,
          6
        ],
        label: "Green, a little soft"
      }
    ],
    start: [
      "ripe-yellow",
      "ripe-gold",
      "hard-green"
    ],
    target: 9
  },
  "the-unfair-game": {
    mode: "train",
    classes: [
      {
        id: "friendly",
        emoji: "🕊️",
        label: "Friendly"
      },
      {
        id: "dangerous",
        emoji: "⚠️",
        label: "Dangerous"
      }
    ],
    examples: [
      {
        id: "bandit",
        emoji: "🗡️",
        answer: "dangerous",
        features: [
          9,
          9,
          9
        ],
        label: "Grim bandit, dark cloak, attacks"
      },
      {
        id: "raider",
        emoji: "🏹",
        answer: "dangerous",
        features: [
          8,
          9,
          8
        ],
        label: "Grim raider, dark cloak, attacks"
      },
      {
        id: "villager",
        emoji: "🧑‍🌾",
        answer: "friendly",
        features: [
          1,
          1,
          0
        ],
        label: "Smiling villager, white shirt, helps"
      },
      {
        id: "baker",
        emoji: "🧑‍🍳",
        answer: "friendly",
        features: [
          0,
          1,
          0
        ],
        label: "Smiling baker, white apron, helps"
      },
      {
        id: "farmer",
        emoji: "👩‍🌾",
        answer: "friendly",
        features: [
          1,
          2,
          0
        ],
        label: "Smiling farmer, light coat, helps"
      },
      {
        id: "healer",
        emoji: "🧙",
        answer: "friendly",
        features: [
          9,
          8,
          0
        ],
        label: "Serious healer, dark cloak, helps"
      },
      {
        id: "trickster",
        emoji: "🎭",
        answer: "dangerous",
        features: [
          1,
          1,
          9
        ],
        label: "Smiling trickster, white shirt, attacks"
      }
    ],
    tests: [
      {
        id: "meet-thief",
        emoji: "😁",
        answer: "dangerous",
        features: [
          1,
          2,
          8
        ],
        label: "Smiling thief in white, attacks travellers"
      },
      {
        id: "meet-librarian",
        emoji: "📚",
        answer: "friendly",
        features: [
          8,
          4,
          0
        ],
        label: "Serious librarian, lends books"
      },
      {
        id: "meet-guard",
        emoji: "💂",
        answer: "friendly",
        features: [
          7,
          8,
          1
        ],
        label: "Quiet guard in a dark cloak, protects people"
      },
      {
        id: "meet-doctor",
        emoji: "🥼",
        answer: "friendly",
        features: [
          8,
          8,
          0
        ],
        label: "Serious doctor in a dark cloak, heals people"
      },
      {
        id: "meet-bandit",
        emoji: "🗡️",
        answer: "dangerous",
        features: [
          9,
          8,
          9
        ],
        label: "Grim bandit, attacks the village"
      },
      {
        id: "meet-neighbour",
        emoji: "🙂",
        answer: "friendly",
        features: [
          2,
          1,
          0
        ],
        label: "Cheerful neighbour, shares soup"
      }
    ],
    start: [
      "bandit",
      "raider",
      "villager",
      "baker"
    ],
    target: 6
  },
  "build-it-in-order": {
    mode: "sequence",
    steps: [
      {
        id: "train",
        needs: [
          "label",
          "hold-back"
        ],
        label: "Train the model on the labelled photos",
        fail: "I need labelled photos, and some kept aside for the test."
      },
      {
        id: "ask",
        needs: [],
        label: "Ask people what problem they need solved",
        fail: "Nobody to ask."
      },
      {
        id: "release",
        needs: [
          "fix"
        ],
        label: "Let the whole school use it",
        fail: "It still puts batteries in the paper bin! Fix it first."
      },
      {
        id: "label",
        needs: [
          "collect"
        ],
        label: "Label each photo with the right bin",
        fail: "There are no photos to label."
      },
      {
        id: "test",
        needs: [
          "train"
        ],
        label: "Test it on the photos it has never seen",
        fail: "Nothing is trained yet, so there is nothing to test."
      },
      {
        id: "collect",
        needs: [
          "ask"
        ],
        label: "Collect many different photos of rubbish",
        fail: "Photos of what? We don’t know the problem yet."
      },
      {
        id: "fix",
        needs: [
          "test"
        ],
        label: "Find the mistakes and add missing examples",
        fail: "Which mistakes? Run the test first."
      },
      {
        id: "hold-back",
        needs: [
          "label"
        ],
        label: "Keep some labelled photos aside for the test",
        fail: "Label the photos first, or we can’t check the answers."
      }
    ],
    goal: [
      "ask",
      "collect",
      "label",
      "hold-back",
      "train",
      "test",
      "fix",
      "release"
    ],
    unfinished: "The app isn’t ready to help anybody yet.",
    success: "The school sorts its rubbish better, and the class knows how the app works!"
  },
  "why-chatbots-make-things-up": {
    mode: "next-word",
    words: [
      {
        id: "first-umbrella",
        text: "The first umbrella"
      },
      {
        id: "was-invented",
        text: "was invented"
      },
      {
        id: "was-sold",
        text: "was sold"
      },
      {
        id: "was-painted",
        text: "was painted"
      },
      {
        id: "in-paris",
        text: "in Paris"
      },
      {
        id: "in-london",
        text: "in London"
      },
      {
        id: "in-rome",
        text: "in Rome"
      },
      {
        id: "in-1715",
        text: "in 1715"
      },
      {
        id: "by-tailor",
        text: "by a tailor"
      },
      {
        id: "for-queen",
        text: "for a queen"
      }
    ],
    table: [
      {
        word: "first-umbrella",
        next: [
          {
            word: "was-invented",
            percent: 71
          },
          {
            word: "was-sold",
            percent: 20
          },
          {
            word: "was-painted",
            percent: 9
          }
        ]
      },
      {
        word: "was-invented",
        next: [
          {
            word: "in-paris",
            percent: 48
          },
          {
            word: "in-london",
            percent: 33
          },
          {
            word: "in-rome",
            percent: 19
          }
        ]
      },
      {
        word: "was-sold",
        next: [
          {
            word: "in-london",
            percent: 52
          },
          {
            word: "in-paris",
            percent: 37
          },
          {
            word: "in-rome",
            percent: 11
          }
        ]
      },
      {
        word: "was-painted",
        next: [
          {
            word: "in-rome",
            percent: 46
          },
          {
            word: "in-paris",
            percent: 34
          },
          {
            word: "in-london",
            percent: 20
          }
        ]
      },
      {
        word: "in-paris",
        next: [
          {
            word: "in-1715",
            percent: 44
          },
          {
            word: "by-tailor",
            percent: 36
          },
          {
            word: "for-queen",
            percent: 20
          }
        ]
      },
      {
        word: "in-london",
        next: [
          {
            word: "by-tailor",
            percent: 45
          },
          {
            word: "in-1715",
            percent: 38
          },
          {
            word: "for-queen",
            percent: 17
          }
        ]
      },
      {
        word: "in-rome",
        next: [
          {
            word: "for-queen",
            percent: 50
          },
          {
            word: "by-tailor",
            percent: 30
          },
          {
            word: "in-1715",
            percent: 20
          }
        ]
      }
    ],
    sentences: [
      {
        id: "likely",
        kind: "likely",
        start: "first-umbrella",
        length: 3
      },
      {
        id: "unlikely",
        kind: "unlikely",
        start: "first-umbrella",
        length: 3
      }
    ]
  },
  "the-perfect-essay": {
    mode: "story",
    scenes: [
      {
        id: "blank-page",
        text: "Homework: write a fantasy story by Friday. Tim stares at a blank page. What is his best first move?",
        choices: [
          {
            id: "a",
            good: false,
            text: "Wait for a perfect idea",
            result: "Thursday night arrives and the page is still blank. Choose again."
          },
          {
            id: "b",
            good: true,
            text: "Write down 3 rough ideas of his own",
            result: "Messy is fine. “A lighthouse that forgets” is already Tim’s."
          },
          {
            id: "c",
            good: false,
            text: "Ask AI to write the whole story",
            result: "Done in 5 seconds, and Tim has practised nothing. Choose again."
          }
        ]
      },
      {
        id: "stuck-middle",
        text: "His hero is stuck in the lighthouse and so is Tim. What should he ask AI?",
        choices: [
          {
            id: "a",
            good: false,
            text: "“Write the next page for me”",
            result: "It fits, but it doesn’t sound like Tim. Choose again."
          },
          {
            id: "b",
            good: false,
            text: "“Is my story good?”",
            result: "“It’s wonderful!” Nice, but it doesn’t help him write. Choose again."
          },
          {
            id: "c",
            good: true,
            text: "“Ask me 3 questions about my hero”",
            result: "“What is he afraid of?” Suddenly Tim knows what happens next."
          }
        ]
      },
      {
        id: "a-fact",
        text: "AI says every lighthouse lamp is red. Tim wants to use it. What now?",
        choices: [
          {
            id: "a",
            good: true,
            text: "Check it in another source",
            result: "Many are white! AI sounded sure and was wrong."
          },
          {
            id: "b",
            good: false,
            text: "Use it: AI sounds sure",
            result: "Sounding sure isn’t being right. Choose again."
          },
          {
            id: "c",
            good: false,
            text: "Ask the same AI, “Are you sure?”",
            result: "It can repeat the same mistake. Look somewhere else. Choose again."
          }
        ]
      },
      {
        id: "hand-in",
        text: "The story is done. AI asked questions; Tim wrote every line. The school asks students to say if they used AI.",
        choices: [
          {
            id: "a",
            good: false,
            text: "Say nothing: nobody will know",
            result: "If it comes out, people will doubt the work that really was his. Choose again."
          },
          {
            id: "b",
            good: true,
            text: "Add a note: “AI asked me questions”",
            result: "Honest, and now Tim can explain every idea in it."
          },
          {
            id: "c",
            good: false,
            text: "Delete it and start again",
            result: "No need: using AI as a coach was allowed. Choose again."
          }
        ]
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
const story = (picks: [string, string][]): AiState => ({ mode: 'story', picks: picks.map(([scene, choice]) => ({ scene, choice })) })

const SORT = 'what-can-ai-do'
const TRAIN = 'feed-the-machine'
const BIAS = 'the-unfair-game'
const SEQUENCE = 'build-it-in-order'
const WORDS = 'why-chatbots-make-things-up'
const STORY = 'the-perfect-essay'

export const SORT_RIGHT: [string, string][] = [['new-animal', 'can'], ['speech-text', 'can'], ['fake-news', 'partly'], ['dream', 'cannot'], ['read-mind', 'cannot'], ['translate-poem', 'partly'], ['care', 'cannot'], ['mood-text', 'partly']]
const MANGO_START = ['ripe-yellow', 'ripe-gold', 'hard-green']
const MANGO_VARIED = [...MANGO_START, 'ripe-green', 'hard-yellow']
const GAME_START = ['bandit', 'raider', 'villager', 'baker']
const PLAN = ['ask', 'collect', 'label', 'hold-back', 'train', 'test', 'fix', 'release']
const NO_LABELS = ['ask', 'collect', 'train']
/** The good choice of each scene, in order. */
const STORY_RIGHT: [string, string][] = [['blank-page', 'b'], ['stuck-middle', 'c'], ['a-fact', 'a'], ['hand-in', 'b']]
const STORY_WRONG: [string, string] = ['blank-page', 'a']

const blank = { problem: null, errors: [], done: false }

export const AI_CASES: AiCase[] = [
  { ...blank, slug: SORT, name: 'nothing sorted', state: sort([]), progress: { done: 0, total: 8 } },
  { ...blank, slug: SORT, name: 'a card in the wrong bin', state: sort([['dream', 'can'], ['new-animal', 'can']]), errors: ['sort:dream:can'], progress: { done: 1, total: 8 } },
  { ...blank, slug: SORT, name: 'every card right', state: sort(SORT_RIGHT), done: true, progress: { done: 8, total: 8 } },
  { ...blank, slug: SORT, name: 'every card placed, one wrong', state: sort([...SORT_RIGHT.filter(([c]) => c !== 'dream'), ['dream', 'can']]), errors: ['sort:dream:can'], progress: { done: 7, total: 8 } },
  { ...blank, slug: SORT, name: 'an unknown bin', state: sort([['dream', 'maybe']]), problem: 'Unknown bin', errors: ['sort:dream:maybe'], progress: { done: 0, total: 8 } },
  { ...blank, slug: SORT, name: 'a card placed twice', state: sort([['dream', 'cannot'], ['dream', 'can']]), problem: 'twice', errors: ['sort:dream:can'], progress: { done: 1, total: 8 } },
  { ...blank, slug: SEQUENCE, name: 'a program not run yet', state: { mode: 'sequence', program: PLAN, runs: [] }, progress: { done: 0, total: 8 } },
  { ...blank, slug: SEQUENCE, name: 'training with no labels, then a full run', state: { mode: 'sequence', program: PLAN, runs: [NO_LABELS, PLAN] }, errors: ['run:1'], done: true, progress: { done: 8, total: 8 } },
  { ...blank, slug: SEQUENCE, name: 'a run that stops at the training', state: { mode: 'sequence', program: NO_LABELS, runs: [NO_LABELS] }, errors: ['run:1'], progress: { done: 2, total: 8 } },
  { ...blank, slug: SEQUENCE, name: 'a run that stops short', state: { mode: 'sequence', program: ['ask'], runs: [['ask']] }, errors: ['run:1'], progress: { done: 1, total: 8 } },
  { ...blank, slug: SEQUENCE, name: 'an unknown step', state: { mode: 'sequence', program: ['make-tea'], runs: [] }, problem: 'Unknown step', progress: { done: 0, total: 8 } },
  { ...blank, slug: TRAIN, name: 'nothing trained', state: { mode: 'train', training: [], tests: [] }, progress: { done: 0, total: 9 } },
  { ...blank, slug: TRAIN, name: 'the 3 starting mangoes, tested', state: { mode: 'train', training: MANGO_START, tests: [MANGO_START] }, progress: { done: 6, total: 9 } },
  { ...blank, slug: TRAIN, name: 'the two missing kinds added', state: { mode: 'train', training: MANGO_VARIED, tests: [MANGO_START, MANGO_VARIED] }, done: true, progress: { done: 9, total: 9 } },
  { ...blank, slug: TRAIN, name: 'an empty test', state: { mode: 'train', training: [], tests: [[]] }, problem: 'at least 1', progress: { done: 0, total: 9 } },
  { ...blank, slug: BIAS, name: 'the one-sided characters, tested', state: { mode: 'train', training: GAME_START, tests: [GAME_START] }, progress: { done: 3, total: 6 } },
  { ...blank, slug: BIAS, name: 'a serious healer and a smiling trickster added', state: { mode: 'train', training: GAME_START, tests: [[...GAME_START, 'healer', 'trickster']] }, done: true, progress: { done: 6, total: 6 } },
  { ...blank, slug: WORDS, name: 'nothing picked', state: { mode: 'next-word', sentences: [{ sentence: 'likely', words: [] }, { sentence: 'unlikely', words: [] }] }, progress: { done: 0, total: 6 } },
  {
    ...blank,
    slug: WORDS,
    name: 'both sentences complete',
    state: {
      mode: 'next-word',
      sentences: [
        { sentence: 'likely', words: ['was-invented', 'in-paris', 'in-1715'] },
        { sentence: 'unlikely', words: ['was-painted', 'in-london', 'for-queen'] },
      ],
    },
    done: true,
    progress: { done: 6, total: 6 },
  },
  { ...blank, slug: WORDS, name: 'a likely word in the unlikely sentence', state: { mode: 'next-word', sentences: [{ sentence: 'unlikely', words: ['was-invented'] }] }, problem: 'least likely', progress: { done: 1, total: 6 } },
  { ...blank, slug: WORDS, name: 'a word the machine never offered', state: { mode: 'next-word', sentences: [{ sentence: 'likely', words: ['in-paris'] }] }, problem: 'Not one of', progress: { done: 1, total: 6 } },
  { ...blank, slug: STORY, name: 'nothing chosen', state: story([]), progress: { done: 0, total: 4 } },
  { ...blank, slug: STORY, name: 'a choice that goes badly, then the good one', state: story([STORY_WRONG, ...STORY_RIGHT.slice(0, 1)]), errors: [`story:${STORY_WRONG.join(':')}`], progress: { done: 1, total: 4 } },
  { ...blank, slug: STORY, name: 'every scene over', state: story([STORY_WRONG, ...STORY_RIGHT]), errors: [`story:${STORY_WRONG.join(':')}`], done: true, progress: { done: 4, total: 4 } },
  { ...blank, slug: STORY, name: 'a scene played too early', state: story(STORY_RIGHT.slice(1, 2)), problem: 'out of order', progress: { done: 1, total: 4 } },
  { ...blank, slug: STORY, name: 'the same choice twice', state: story([STORY_WRONG, STORY_WRONG]), problem: 'twice', errors: [`story:${STORY_WRONG.join(':')}`, `story:${STORY_WRONG.join(':')}`], progress: { done: 0, total: 4 } },
  { ...blank, slug: STORY, name: 'an unknown choice', state: story([['blank-page', 'z']]), problem: 'Unknown choice', errors: ['story:blank-page:z'], progress: { done: 0, total: 4 } },
]
