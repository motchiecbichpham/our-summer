// Every experiment's lab rules and a set of benches for each, shared by the server and client rule tests
// (`check.test.ts`, `labRules.contract.test.ts`) so both sides run the same cases. Mirrors the lab seeds
// (server/db/seeds/018, 022, 023 and 024); `labPractice.integration.test.ts` checks the seeds still match.
import { type LabFact, type LabRules } from '../types/labPractice.js'
import { type WhatIfChange, type WhatIfOutcome, type WhatIfWatch } from '../types/learning.js'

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
    { step: 1, action: 'place', subject: 'tray', target: null, instance: null, minUnits: null, maxUnits: null },
    { step: 1, action: 'place', subject: 'bottle-or-cup', target: 'tray', instance: null, minUnits: null, maxUnits: null },
    { step: 1, action: 'add', subject: 'baking-soda', target: 'bottle-or-cup', instance: null, minUnits: 2, maxUnits: 3 },
    { step: 2, action: 'add', subject: 'food-colouring', target: 'bottle-or-cup', instance: null, minUnits: 1, maxUnits: 5 },
    { step: 2, action: 'add', subject: 'dish-soap', target: 'bottle-or-cup', instance: null, minUnits: 1, maxUnits: 2 },
    { step: 3, action: 'add', subject: 'vinegar', target: 'bottle-or-cup', instance: null, minUnits: 3, maxUnits: 10 },
  ],
  reactions: [
    {
      effect: 'bubbles',
      isGoal: false,
      colourToken: null,
      inputs: [
        { item: 'baking-soda', minUnits: 2 },
        { item: 'vinegar', minUnits: 3 },
      ],
    },
    {
      effect: 'foam',
      isGoal: true,
      colourToken: null,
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

/** A named bench, with what it should give: its error kinds, the effects that play, and done. */
export type Bench = {
  name: string
  bench: LabFact[]
  errors: string[]
  effects: string[]
  done: boolean
}

export const BENCHES: Bench[] = [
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

// --- Red cabbage colour change (022_red-cabbage-indicator-lab.sql) ---

type Row = Omit<LabRules['goal'][number], 'instance' | 'minUnits' | 'maxUnits'> &
  Partial<Pick<LabRules['goal'][number], 'instance' | 'minUnits' | 'maxUnits'>>
const rows = (list: Row[]): LabRules['goal'] =>
  list.map((r) => ({ instance: null, minUnits: null, maxUnits: null, ...r }))

export const CABBAGE_RULES: LabRules = {
  items: [
    { slug: 'red-cabbage-juice', roles: ['substance'], capacity: null, colourToken: '--color-3d-cabbage', quantity: 1 },
    { slug: 'water', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'vinegar', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'lemon-juice', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'baking-soda', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'tablespoon', roles: ['measure', 'stirrer'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'bottle-or-cup', roles: ['container'], capacity: 20, colourToken: null, quantity: 4 },
  ],
  start: [],
  goal: rows([
    { step: 2, action: 'place', subject: 'bottle-or-cup', target: null },
    ...[1, 2, 3, 4].map(
      (instance): Row => ({ step: 2, action: 'add', subject: 'red-cabbage-juice', target: 'bottle-or-cup', instance, minUnits: 2, maxUnits: 4 }),
    ),
    { step: 3, action: 'add', subject: 'water', target: 'bottle-or-cup', instance: 1, minUnits: 1, maxUnits: 3 },
    { step: 3, action: 'add', subject: 'vinegar', target: 'bottle-or-cup', instance: 2, minUnits: 1, maxUnits: 3 },
    { step: 3, action: 'add', subject: 'lemon-juice', target: 'bottle-or-cup', instance: 3, minUnits: 1, maxUnits: 3 },
    { step: 3, action: 'add', subject: 'baking-soda', target: 'bottle-or-cup', instance: 4, minUnits: 1, maxUnits: 1 },
  ]),
  reactions: [
    {
      effect: 'colour',
      isGoal: false,
      colourToken: '--color-3d-acid',
      inputs: [
        { item: 'red-cabbage-juice', minUnits: 2 },
        { item: 'vinegar', minUnits: 1 },
      ],
    },
    {
      effect: 'colour',
      isGoal: false,
      colourToken: '--color-3d-acid',
      inputs: [
        { item: 'red-cabbage-juice', minUnits: 2 },
        { item: 'lemon-juice', minUnits: 1 },
      ],
    },
    {
      effect: 'colour',
      isGoal: true,
      colourToken: '--color-3d-base',
      inputs: [
        { item: 'red-cabbage-juice', minUnits: 2 },
        { item: 'baking-soda', minUnits: 1 },
      ],
    },
  ],
}

const cup = (instance: number) => ({ item: 'bottle-or-cup', instance })
const addTo = (instance: number, item: string, units: number, seq: number): LabFact => ({
  action: 'add',
  subject: { item },
  target: cup(instance),
  units,
  seq,
})

export const CUPS_SET_UP: LabFact[] = [
  { action: 'place', subject: cup(1), target: { spot: 'table-left' } },
  { action: 'place', subject: cup(2), target: { spot: 'table-centre' } },
  { action: 'place', subject: cup(3), target: { spot: 'table-right' } },
  { action: 'place', subject: cup(4), target: { spot: 'table-back-left' } },
  { action: 'place', subject: { item: 'tablespoon', instance: 1 }, target: { spot: 'table-back-right' } },
]

const juiceInEach = [1, 2, 3, 4].map((i) => addTo(i, 'red-cabbage-juice', 3, i))

export const CABBAGE_BENCHES: Bench[] = [
  { name: 'cups set up', bench: CUPS_SET_UP, errors: [], effects: [], done: false },
  { name: 'juice in every cup', bench: [...CUPS_SET_UP, ...juiceInEach], errors: [], effects: [], done: false },
  {
    name: 'four colours',
    bench: [
      ...CUPS_SET_UP,
      ...juiceInEach,
      addTo(1, 'water', 2, 5),
      addTo(2, 'vinegar', 2, 6),
      addTo(3, 'lemon-juice', 2, 7),
      addTo(4, 'baking-soda', 1, 8),
    ],
    errors: [],
    effects: ['colour:full', 'colour:full', 'colour:full'],
    done: true,
  },
  {
    name: 'vinegar in the water cup',
    bench: [...CUPS_SET_UP, ...juiceInEach, addTo(1, 'vinegar', 2, 5)],
    errors: ['extra:vinegar'],
    effects: ['colour:weak'],
    done: false,
  },
  {
    name: 'baking soda before the juice',
    bench: [...CUPS_SET_UP, addTo(4, 'baking-soda', 1, 1), addTo(4, 'red-cabbage-juice', 3, 2)],
    errors: ['order:baking-soda'],
    effects: ['colour:weak'],
    done: false,
  },
  {
    name: 'only the base cup',
    bench: [...CUPS_SET_UP, addTo(4, 'red-cabbage-juice', 3, 1), addTo(4, 'baking-soda', 1, 2)],
    errors: [],
    effects: ['colour:full'],
    done: false,
  },
]

// --- Elephant toothpaste (023_elephant-toothpaste-lab.sql) ---

export const TOOTHPASTE_RULES: LabRules = {
  items: [
    { slug: 'hydrogen-peroxide', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'dish-soap', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'food-colouring', roles: ['substance'], capacity: null, colourToken: '--color-3d-lava', quantity: 1 },
    { slug: 'water', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'dry-yeast', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'tablespoon', roles: ['measure', 'stirrer'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'tray', roles: ['surface'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'bottle-or-cup', roles: ['container'], capacity: 20, colourToken: null, quantity: 1 },
  ],
  start: [],
  goal: rows([
    { step: 1, action: 'place', subject: 'tray', target: null },
    { step: 1, action: 'place', subject: 'bottle-or-cup', target: 'tray' },
    { step: 2, action: 'add', subject: 'hydrogen-peroxide', target: 'bottle-or-cup', minUnits: 3, maxUnits: 6 },
    { step: 2, action: 'add', subject: 'dish-soap', target: 'bottle-or-cup', minUnits: 1, maxUnits: 2 },
    { step: 2, action: 'add', subject: 'food-colouring', target: 'bottle-or-cup', minUnits: 1, maxUnits: 5 },
    { step: 4, action: 'add', subject: 'water', target: 'bottle-or-cup', minUnits: 1, maxUnits: 2 },
    { step: 4, action: 'add', subject: 'dry-yeast', target: 'bottle-or-cup', minUnits: 1, maxUnits: 1 },
  ]),
  reactions: [
    {
      effect: 'bubbles',
      isGoal: false,
      colourToken: null,
      inputs: [
        { item: 'hydrogen-peroxide', minUnits: 3 },
        { item: 'dry-yeast', minUnits: 1 },
      ],
    },
    {
      effect: 'foam',
      isGoal: true,
      colourToken: null,
      inputs: [
        { item: 'hydrogen-peroxide', minUnits: 3 },
        { item: 'dry-yeast', minUnits: 1 },
        { item: 'dish-soap', minUnits: 1 },
      ],
    },
  ],
}

export const TOOTHPASTE_BENCHES: Bench[] = [
  {
    name: 'the foam',
    bench: [
      ...SET_UP,
      add('hydrogen-peroxide', 4, 1),
      add('dish-soap', 1, 2),
      add('food-colouring', 2, 3),
      add('water', 1, 4),
      add('dry-yeast', 1, 5),
    ],
    errors: [],
    effects: ['bubbles:full', 'foam:full'],
    done: true,
  },
  {
    name: 'yeast first',
    bench: [...SET_UP, add('dry-yeast', 1, 1)],
    errors: ['order:dry-yeast'],
    effects: [],
    done: false,
  },
  {
    name: 'no soap',
    bench: [...SET_UP, add('hydrogen-peroxide', 4, 1), add('food-colouring', 2, 2), add('water', 1, 3), add('dry-yeast', 1, 4)],
    errors: ['order:water', 'order:dry-yeast'],
    effects: ['bubbles:weak'],
    done: false,
  },
]

// --- Rainbow milk (024_rainbow-milk-lab.sql) ---

export const MILK_RULES: LabRules = {
  items: [
    { slug: 'whole-milk', roles: ['substance'], capacity: null, colourToken: '--color-3d-milk', quantity: 1 },
    { slug: 'food-colouring', roles: ['substance'], capacity: null, colourToken: '--color-3d-lava', quantity: 1 },
    { slug: 'dish-soap', roles: ['substance'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'cotton-swab', roles: ['stirrer'], capacity: null, colourToken: null, quantity: 1 },
    { slug: 'shallow-plate', roles: ['container'], capacity: 14, colourToken: null, quantity: 1 },
  ],
  start: [],
  goal: rows([
    { step: 1, action: 'place', subject: 'shallow-plate', target: null },
    { step: 1, action: 'add', subject: 'whole-milk', target: 'shallow-plate', minUnits: 2, maxUnits: 5 },
    { step: 2, action: 'add', subject: 'food-colouring', target: 'shallow-plate', minUnits: 2, maxUnits: 6 },
    { step: 4, action: 'add', subject: 'dish-soap', target: 'shallow-plate', minUnits: 1, maxUnits: 1 },
    { step: 4, action: 'stir', subject: null, target: 'shallow-plate' },
  ]),
  reactions: [
    {
      effect: 'swirl',
      isGoal: true,
      colourToken: null,
      inputs: [
        { item: 'whole-milk', minUnits: 2 },
        { item: 'food-colouring', minUnits: 2 },
        { item: 'dish-soap', minUnits: 1 },
      ],
    },
  ],
}

const plate = { item: 'shallow-plate', instance: 1 }
const pour = (item: string, units: number, seq: number): LabFact => ({ action: 'add', subject: { item }, target: plate, units, seq })

export const MILK_SET_UP: LabFact[] = [
  { action: 'place', subject: plate, target: { spot: 'table-centre' } },
  { action: 'place', subject: { item: 'cotton-swab', instance: 1 }, target: { spot: 'table-right' } },
]

export const MILK_BENCHES: Bench[] = [
  {
    name: 'the swirl',
    bench: [...MILK_SET_UP, pour('whole-milk', 3, 1), pour('food-colouring', 3, 2), pour('dish-soap', 1, 3), { action: 'stir', target: plate, seq: 4 }],
    errors: [],
    effects: ['swirl:full'],
    done: true,
  },
  {
    name: 'soap before the colours',
    bench: [...MILK_SET_UP, pour('whole-milk', 3, 1), pour('dish-soap', 1, 2), pour('food-colouring', 3, 3)],
    errors: ['order:dish-soap'],
    effects: ['swirl:weak'],
    done: false,
  },
  {
    name: 'soap in, not touched yet',
    bench: [...MILK_SET_UP, pour('whole-milk', 3, 1), pour('food-colouring', 3, 2), pour('dish-soap', 1, 3)],
    errors: [],
    effects: ['swirl:full'],
    done: false,
  },
]

/** Every seeded lab, by experiment slug, with its benches. */
export const LABS: { slug: string; rules: LabRules; benches: Bench[] }[] = [
  { slug: 'mini-volcano', rules: VOLCANO_RULES, benches: BENCHES },
  { slug: 'red-cabbage-indicator', rules: CABBAGE_RULES, benches: CABBAGE_BENCHES },
  { slug: 'elephant-toothpaste', rules: TOOTHPASTE_RULES, benches: TOOTHPASTE_BENCHES },
  { slug: 'rainbow-milk', rules: MILK_RULES, benches: MILK_BENCHES },
]

// --- What ifs (server/db/seeds/041_lab-learning.sql; docs/specs/lab-learning-loop.md) ---

/** A seeded What if, a bench that does all its changed steps, and the result that bench must give. */
export type WhatIfCase = {
  slug: string
  id: string
  rules: LabRules
  change: WhatIfChange
  watch: WhatIfWatch
  bench: LabFact[]
  outcome: WhatIfOutcome
}

const cabbageCupFour = (item: string, units: number): LabFact[] => [
  ...CUPS_SET_UP,
  ...juiceInEach,
  addTo(1, 'water', 1, 5),
  addTo(2, 'vinegar', 1, 6),
  addTo(3, 'lemon-juice', 1, 7),
  addTo(4, item, units, 8),
]

export const WHAT_IFS: WhatIfCase[] = [
  {
    slug: 'mini-volcano',
    id: 'no-soap',
    rules: VOLCANO_RULES,
    change: { remove: ['dish-soap'], swap: [] },
    watch: { item: 'bottle-or-cup', instance: null },
    bench: [...SET_UP, add('baking-soda', 2, 1), add('food-colouring', 2, 2), add('vinegar', 4, 3)],
    outcome: { effect: 'bubbles', colourToken: null },
  },
  {
    slug: 'mini-volcano',
    id: 'salt',
    rules: VOLCANO_RULES,
    change: { remove: [], swap: [{ from: 'baking-soda', to: 'salt' }] },
    watch: { item: 'bottle-or-cup', instance: null },
    bench: [...SET_UP, add('salt', 2, 1), add('food-colouring', 2, 2), add('dish-soap', 1, 3), add('vinegar', 4, 4)],
    outcome: { effect: 'none', colourToken: null },
  },
  {
    slug: 'red-cabbage-indicator',
    id: 'vinegar-in-cup-four',
    rules: CABBAGE_RULES,
    change: { remove: [], swap: [{ from: 'baking-soda', to: 'vinegar' }] },
    watch: { item: 'bottle-or-cup', instance: 4 },
    bench: cabbageCupFour('vinegar', 1),
    outcome: { effect: 'colour', colourToken: '--color-3d-acid' },
  },
  {
    slug: 'red-cabbage-indicator',
    id: 'water-in-cup-four',
    rules: CABBAGE_RULES,
    change: { remove: [], swap: [{ from: 'baking-soda', to: 'water' }] },
    watch: { item: 'bottle-or-cup', instance: 4 },
    bench: cabbageCupFour('water', 1),
    outcome: { effect: 'none', colourToken: null },
  },
  {
    slug: 'elephant-toothpaste',
    id: 'no-soap',
    rules: TOOTHPASTE_RULES,
    change: { remove: ['dish-soap'], swap: [] },
    watch: { item: 'bottle-or-cup', instance: null },
    bench: [...SET_UP, add('hydrogen-peroxide', 4, 1), add('food-colouring', 2, 2), add('water', 1, 3), add('dry-yeast', 1, 4)],
    outcome: { effect: 'bubbles', colourToken: null },
  },
  {
    slug: 'elephant-toothpaste',
    id: 'no-yeast',
    rules: TOOTHPASTE_RULES,
    change: { remove: ['dry-yeast'], swap: [] },
    watch: { item: 'bottle-or-cup', instance: null },
    bench: [...SET_UP, add('hydrogen-peroxide', 4, 1), add('dish-soap', 1, 2), add('food-colouring', 2, 3), add('water', 1, 4)],
    outcome: { effect: 'none', colourToken: null },
  },
  {
    slug: 'rainbow-milk',
    id: 'no-soap',
    rules: MILK_RULES,
    change: { remove: ['dish-soap'], swap: [] },
    watch: { item: 'shallow-plate', instance: null },
    bench: [...MILK_SET_UP, pour('whole-milk', 3, 1), pour('food-colouring', 3, 2), { action: 'stir', target: plate, seq: 3 }],
    outcome: { effect: 'none', colourToken: null },
  },
  {
    slug: 'rainbow-milk',
    id: 'no-colour',
    rules: MILK_RULES,
    change: { remove: ['food-colouring'], swap: [] },
    watch: { item: 'shallow-plate', instance: null },
    bench: [...MILK_SET_UP, pour('whole-milk', 3, 1), pour('dish-soap', 1, 2), { action: 'stir', target: plate, seq: 3 }],
    outcome: { effect: 'none', colourToken: null },
  },
]
