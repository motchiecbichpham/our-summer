// The mini volcano's lab rules and a set of benches, shared by the server and client rule tests
// (`check.test.ts`, `labRules.contract.test.ts`) so both sides run the same cases. Mirrors
// server/db/seeds/018_mini-volcano-lab.sql; `labPractice.integration.test.ts` checks the seed still matches.
import { type LabFact, type LabRules } from '../types/labPractice.js'

export const VOLCANO_RULES: LabRules = {
  items: [
    { slug: 'baking-soda', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'salt', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'vinegar', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'food-colouring', roles: ['substance'], capacity: null, colourToken: '--color-3d-lava', quantity: 1 },
    { slug: 'dish-soap', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'tablespoon', roles: ['measure', 'stirrer'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'tray', roles: ['surface'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'bottle-or-cup', roles: ['container'], capacity: 20, colourToken: null, quantity: 1 },
  ],
  start: [],
  goal: [
    { step: 1, action: 'place', subject: 'tray', target: null, minUnits: null, maxUnits: null },
    { step: 1, action: 'place', subject: 'bottle-or-cup', target: 'tray', minUnits: null, maxUnits: null },
    { step: 1, action: 'add', subject: 'baking-soda', target: 'bottle-or-cup', minUnits: 2, maxUnits: 3 },
    { step: 2, action: 'add', subject: 'food-colouring', target: 'bottle-or-cup', minUnits: 1, maxUnits: 5 },
    { step: 2, action: 'add', subject: 'dish-soap', target: 'bottle-or-cup', minUnits: 1, maxUnits: 2 },
    { step: 3, action: 'add', subject: 'vinegar', target: 'bottle-or-cup', minUnits: 3, maxUnits: 10 },
  ],
  reactions: [
    {
      effect: 'bubbles',
      isGoal: false,
      inputs: [
        { item: 'baking-soda', minUnits: 2 },
        { item: 'vinegar', minUnits: 3 },
      ],
    },
    {
      effect: 'foam',
      isGoal: true,
      inputs: [
        { item: 'baking-soda', minUnits: 2 },
        { item: 'vinegar', minUnits: 3 },
        { item: 'dish-soap', minUnits: 1 },
      ],
    },
  ],
}

const bottle = { item: 'bottle-or-cup', instance: 1 }
const add = (item: string, units: number, seq: number): LabFact => ({
  action: 'add',
  subject: { item },
  target: bottle,
  units,
  seq,
})

export const SET_UP: LabFact[] = [
  { action: 'place', subject: { item: 'tray', instance: 1 }, target: { spot: 'table-centre' } },
  { action: 'place', subject: bottle, target: { item: 'tray', instance: 1 } },
  { action: 'place', subject: { item: 'tablespoon', instance: 1 }, target: { spot: 'table-right' } },
]

/** Named benches, with what each should give: its error kinds, the effects that play, and done. */
export const BENCHES: {
  name: string
  bench: LabFact[]
  errors: string[]
  effects: string[]
  done: boolean
}[] = [
  { name: 'empty', bench: [], errors: [], effects: [], done: false },
  { name: 'set up', bench: SET_UP, errors: [], effects: [], done: false },
  {
    name: 'the volcano',
    bench: [...SET_UP, add('baking-soda', 2, 1), add('food-colouring', 3, 2), add('dish-soap', 1, 3), add('vinegar', 4, 4)],
    errors: [],
    effects: ['bubbles:full', 'foam:full'],
    done: true,
  },
  {
    name: 'soap before colour (same step)',
    bench: [...SET_UP, add('baking-soda', 3, 1), add('dish-soap', 2, 2), add('food-colouring', 1, 3), add('vinegar', 10, 4)],
    errors: [],
    effects: ['bubbles:full', 'foam:full'],
    done: true,
  },
  {
    name: 'the volcano plus salt',
    bench: [
      ...SET_UP,
      add('baking-soda', 2, 1),
      add('salt', 1, 2),
      add('food-colouring', 3, 3),
      add('dish-soap', 1, 4),
      add('vinegar', 4, 5),
    ],
    errors: ['extra:salt'],
    effects: ['bubbles:weak', 'foam:weak'],
    done: false,
  },
  {
    name: 'too little baking soda',
    bench: [...SET_UP, add('baking-soda', 1, 1), add('food-colouring', 3, 2), add('dish-soap', 1, 3), add('vinegar', 4, 4)],
    errors: ['too_little:food-colouring', 'too_little:dish-soap', 'too_little:vinegar'],
    effects: ['bubbles:weak', 'foam:weak'],
    done: false,
  },
  {
    name: 'too little baking soda, not yet a problem',
    bench: [...SET_UP, add('baking-soda', 1, 1)],
    errors: [],
    effects: [],
    done: false,
  },
  {
    name: 'vinegar before the soap and colour',
    bench: [...SET_UP, add('baking-soda', 2, 1), add('vinegar', 3, 2)],
    errors: ['order:vinegar'],
    effects: ['bubbles:weak'],
    done: false,
  },
  {
    name: 'too much soap',
    bench: [...SET_UP, add('baking-soda', 2, 1), add('dish-soap', 3, 2)],
    errors: ['too_much:dish-soap'],
    effects: [],
    done: false,
  },
  {
    name: 'no tray',
    bench: [
      { action: 'place', subject: bottle, target: { spot: 'table-centre' } },
      add('baking-soda', 2, 1),
      add('food-colouring', 3, 2),
      add('dish-soap', 1, 3),
      add('vinegar', 4, 4),
    ],
    errors: [],
    effects: ['bubbles:full', 'foam:full'],
    done: false,
  },
]
