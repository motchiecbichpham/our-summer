// Every AI lesson's recall questions with their answers (English), as a recap replay receives them
// (docs/specs/ai-lesson-recap.md, FR-6). Shared by the server and client recall-mark tests (`aiRules.contract.test.ts`)
// so both sides run the same cases. Mirrors the seed (server/db/seeds/042_ai-basics.sql);
// `aiBasics.integration.test.ts` checks the seed still matches.
import { type AiReplayQuestion } from '../types/aiBasics.js'

export const AI_REPLAY: Record<string, AiReplayQuestion[]> = {
  "is-it-ai": [
    {
      "id": "what-makes-ai",
      "text": "What makes a program AI?",
      "options": [
        {
          "id": "learns",
          "text": "It learns patterns from examples"
        },
        {
          "id": "plugged-in",
          "text": "It is plugged in"
        },
        {
          "id": "screen",
          "text": "It has a screen"
        }
      ],
      "correctOptionId": "learns",
      "why": "AI programs learn patterns from examples instead of only following rules a person wrote."
    },
    {
      "id": "music-app",
      "text": "A music app suggests songs you might like. How did it get good at that?",
      "options": [
        {
          "id": "listened",
          "text": "It learned from what many people listened to"
        },
        {
          "id": "person-picked",
          "text": "Someone picked every song just for you"
        },
        {
          "id": "random",
          "text": "It picks songs at random"
        }
      ],
      "correctOptionId": "listened",
      "why": "It learned from what huge numbers of people listened to, which is learning from examples."
    }
  ],
  "exact-instructions": [
    {
      "id": "every-step",
      "text": "Why must a program list every single step?",
      "options": [
        {
          "id": "only-told",
          "text": "A computer does only what it is told"
        },
        {
          "id": "likes-lists",
          "text": "Computers like long lists"
        },
        {
          "id": "slower",
          "text": "To make it slower"
        }
      ],
      "correctOptionId": "only-told",
      "why": "A computer does only what it is told. It can’t fill in steps that seem obvious to you."
    },
    {
      "id": "milk-bottle",
      "text": "A robot’s program says “Pour the milk” before “Open the bottle”. What happens?",
      "options": [
        {
          "id": "stops-closed",
          "text": "It stops: the bottle is closed"
        },
        {
          "id": "opens-first",
          "text": "It opens the bottle first by itself"
        },
        {
          "id": "pours-water",
          "text": "It pours water instead"
        }
      ],
      "correctOptionId": "stops-closed",
      "why": "The robot follows the order it was given, so it tries to pour from a closed bottle and stops."
    }
  ],
  "learning-from-examples": [
    {
      "id": "how-learns",
      "text": "How does a machine learning program learn?",
      "options": [
        {
          "id": "examples",
          "text": "From examples"
        },
        {
          "id": "sleeping",
          "text": "By sleeping"
        },
        {
          "id": "one-rule",
          "text": "From one rule a person writes"
        }
      ],
      "correctOptionId": "examples",
      "why": "It learns from examples with the right answers, and uses them on new things."
    },
    {
      "id": "why-varied",
      "text": "Why give a machine many different examples?",
      "options": [
        {
          "id": "real-pattern",
          "text": "So it finds the real pattern"
        },
        {
          "id": "faster",
          "text": "So it runs faster"
        },
        {
          "id": "one-enough",
          "text": "There’s no need: one is enough"
        }
      ],
      "correctOptionId": "real-pattern",
      "why": "Different examples show what really matters (like spikes) and what doesn’t (like size)."
    }
  ],
  "data-is-food": [
    {
      "id": "why-tomato",
      "text": "Why did the sorter call apples tomatoes at first?",
      "options": [
        {
          "id": "never-seen",
          "text": "It had never seen an apple"
        },
        {
          "id": "same-fruit",
          "text": "Apples really are tomatoes"
        },
        {
          "id": "broken",
          "text": "Its screen was broken"
        }
      ],
      "correctOptionId": "never-seen",
      "why": "It had never seen an apple. A model can only use the examples it was given."
    },
    {
      "id": "get-better",
      "text": "What does an AI need to get better at a task?",
      "options": [
        {
          "id": "more-examples",
          "text": "More good, varied examples"
        },
        {
          "id": "bigger-screen",
          "text": "A bigger screen"
        },
        {
          "id": "faster-internet",
          "text": "Faster internet"
        }
      ],
      "correctOptionId": "more-examples",
      "why": "More good, varied examples. Data is the food an AI learns from."
    }
  ],
  "when-ai-gets-it-wrong": [
    {
      "id": "what-bias",
      "text": "What is bias in AI?",
      "options": [
        {
          "id": "left-out",
          "text": "Data leaves some cases out, so the AI is wrong about them"
        },
        {
          "id": "slow",
          "text": "The AI is too slow"
        },
        {
          "id": "switched-off",
          "text": "The AI is switched off"
        }
      ],
      "correctOptionId": "left-out",
      "why": "When training data leaves some groups out or shows them too little, the AI is wrong or unfair about them."
    },
    {
      "id": "fix-bias",
      "text": "How can you fix a model that is biased?",
      "options": [
        {
          "id": "every-kind",
          "text": "Train it with examples of every kind"
        },
        {
          "id": "brighter",
          "text": "Make the screen brighter"
        },
        {
          "id": "fewer",
          "text": "Use fewer examples"
        }
      ],
      "correctOptionId": "every-kind",
      "why": "Train it with fair examples of every kind, then test it on every kind too."
    }
  ],
  "patterns-everywhere": [
    {
      "id": "stores-picture",
      "text": "How does a computer store a black-and-white picture?",
      "options": [
        {
          "id": "grid",
          "text": "As a grid of 0s and 1s"
        },
        {
          "id": "colour-names",
          "text": "As a list of colour names"
        },
        {
          "id": "cant",
          "text": "It can’t store pictures"
        }
      ],
      "correctOptionId": "grid",
      "why": "As a grid of numbers: here, 1 for a filled pixel and 0 for an empty one."
    },
    {
      "id": "patterns-not-numbers",
      "text": "Why must an AI learn patterns, not exact numbers?",
      "options": [
        {
          "id": "same-shape",
          "text": "The same shape can be different numbers"
        },
        {
          "id": "boring",
          "text": "Numbers are boring"
        },
        {
          "id": "cant-read",
          "text": "It can’t read numbers"
        }
      ],
      "correctOptionId": "same-shape",
      "why": "The same shape can be made of very different numbers, for example when it moves or changes size."
    }
  ],
  "guess-the-next-word": [
    {
      "id": "chatbot-writes",
      "text": "What does a chatbot do when it writes an answer?",
      "options": [
        {
          "id": "predicts",
          "text": "It predicts likely next words, one by one"
        },
        {
          "id": "copies",
          "text": "It copies a whole answer from one book"
        },
        {
          "id": "thinks",
          "text": "It thinks exactly like a person"
        }
      ],
      "correctOptionId": "predicts",
      "why": "It predicts a likely next word, again and again, from patterns in the text it learned from."
    },
    {
      "id": "sounds-right",
      "text": "Why can a chatbot say something false that sounds right?",
      "options": [
        {
          "id": "likely-words",
          "text": "It picks likely words, not checked facts"
        },
        {
          "id": "tricks",
          "text": "It wants to trick you"
        },
        {
          "id": "never-wrong",
          "text": "It can’t: chatbots are never wrong"
        }
      ],
      "correctOptionId": "likely-words",
      "why": "It chooses likely words, not checked facts. So always check important answers."
    }
  ],
  "is-it-real": [
    {
      "id": "ai-clue",
      "text": "Which is a clue that a picture may be made by AI?",
      "options": [
        {
          "id": "extra-fingers",
          "text": "Hands with extra fingers"
        },
        {
          "id": "in-colour",
          "text": "It is in colour"
        },
        {
          "id": "has-sky",
          "text": "It has a sky"
        }
      ],
      "correctOptionId": "extra-fingers",
      "why": "Hands with extra fingers and garbled writing are common clues, but not proof."
    },
    {
      "id": "know-real",
      "text": "What is the best way to know if a story is real?",
      "options": [
        {
          "id": "check-sources",
          "text": "Check who made it and find other trusted sources"
        },
        {
          "id": "count-likes",
          "text": "Count how many likes it has"
        },
        {
          "id": "length",
          "text": "See if it is long"
        }
      ],
      "correctOptionId": "check-sources",
      "why": "Check who made it and look for the same story from other trusted sources."
    }
  ],
  "ai-and-me": [
    {
      "id": "never-share",
      "text": "Which should you never share with a chatbot?",
      "options": [
        {
          "id": "password",
          "text": "Your password"
        },
        {
          "id": "fav-animal",
          "text": "Your favourite animal"
        },
        {
          "id": "maths-question",
          "text": "A maths question"
        }
      ],
      "correctOptionId": "password",
      "why": "Passwords and details that show who or where you are stay private."
    },
    {
      "id": "new-app",
      "text": "Before signing up for a new AI app, you should…",
      "options": [
        {
          "id": "ask-adult",
          "text": "Ask an adult first"
        },
        {
          "id": "give-address",
          "text": "Give your full name and address"
        },
        {
          "id": "share-location",
          "text": "Share your location"
        }
      ],
      "correctOptionId": "ask-adult",
      "why": "An adult can check the age limit and what the app does with your data."
    }
  ]
}
