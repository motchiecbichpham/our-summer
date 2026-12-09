// The mini volcano's lab session as GET /api/lab-practice/mini-volcano/session returns it (English), from the real seeds:
// the experiment (009), its lab items, goal and reactions (018) and its guess and What ifs (041).
import { type HubDeviceDetail, type LabItem, type LabProgress, type LabSession, type WhatIfView } from '../shared'
import { miniVolcano, volcanoDetail } from './labFixtures'

type ItemSeed = Pick<LabItem, 'slug' | 'name' | 'kind' | 'roles' | 'description'> & Partial<LabItem>

const item = (seed: ItemSeed): LabItem => ({
  form: null,
  unit: null,
  measure: null,
  capacity: null,
  colourToken: null,
  hubDevice: seed.slug,
  quantity: 1,
  startsOn: 'shelf',
  ...seed,
})

/** In the order of the experiment's `practice.items`. */
export const volcanoItems: LabItem[] = [
  item({
    slug: 'baking-soda',
    name: 'Baking soda',
    kind: 'ingredient',
    roles: ['substance'],
    form: 'powder',
    unit: 'tbsp',
    measure: 'tablespoon',
    description: 'A white powder (sodium bicarbonate). It is a base: it fizzes when it meets an acid.',
  }),
  item({
    slug: 'salt',
    name: 'Salt',
    kind: 'ingredient',
    roles: ['substance'],
    form: 'powder',
    unit: 'tbsp',
    measure: 'tablespoon',
    hubDevice: 'table-salt',
    description: 'Table salt: small white crystals that look a lot like baking soda.',
  }),
  item({
    slug: 'vinegar',
    name: 'Vinegar',
    kind: 'ingredient',
    roles: ['substance'],
    form: 'liquid',
    unit: 'splash',
    description: 'A weak acid (about 5% acetic acid). It fizzes with baking soda.',
  }),
  item({
    slug: 'food-colouring',
    name: 'Food colouring',
    kind: 'ingredient',
    roles: ['substance'],
    form: 'liquid',
    unit: 'drop',
    colourToken: '--color-3d-lava',
    description: "A few drops colour a whole mix. It doesn't react: it only adds colour.",
  }),
  item({
    slug: 'dish-soap',
    name: 'Dish soap',
    kind: 'ingredient',
    roles: ['substance'],
    form: 'gel',
    unit: 'squirt',
    description: 'Washing-up liquid. It traps gas bubbles and turns them into foam.',
  }),
  item({
    slug: 'tablespoon',
    name: 'Tablespoon',
    kind: 'equipment',
    roles: ['measure', 'stirrer'],
    description: 'A big spoon for measuring powders, one spoonful at a time. You can stir with it too.',
  }),
  item({
    slug: 'tray',
    name: 'Tray',
    kind: 'equipment',
    roles: ['surface'],
    description: 'A flat tray to stand things on. It catches anything that spills over.',
  }),
  item({
    slug: 'bottle-or-cup',
    name: 'Bottle or cup',
    kind: 'equipment',
    roles: ['container'],
    capacity: 20,
    description: 'A clear plastic bottle or a cup. The mix goes in here, and the reaction happens inside.',
  }),
]

export const volcanoWhatIfs: WhatIfView[] = [
  {
    id: 'no-soap',
    label: "What if there's no dish soap?",
    question: 'Without dish soap, what will you see?',
    options: [
      { id: 'same-foam', text: 'Lots of foam, as before' },
      { id: 'bubbles', text: 'Bubbles, but no foam rising out' },
      { id: 'nothing', text: 'Nothing at all' },
    ],
    remove: ['dish-soap'],
    swap: [],
    watch: { item: 'bottle-or-cup', instance: null },
    done: false,
    myGuess: null,
  },
  {
    id: 'salt',
    label: 'What if you use salt instead of baking soda?',
    question: 'With salt instead of baking soda, what will happen?',
    options: [
      { id: 'same-foam', text: 'The same foam' },
      { id: 'more-foam', text: 'Even more foam' },
      { id: 'nothing', text: 'Nothing happens' },
    ],
    remove: [],
    swap: [{ from: 'baking-soda', to: 'salt' }],
    watch: { item: 'bottle-or-cup', instance: null },
    done: false,
    myGuess: null,
  },
]

export const volcanoProgress = (changes: Partial<LabProgress> = {}): LabProgress => ({
  status: 'in_progress',
  attempt: 1,
  bench: null,
  benchVersion: 0,
  activeSeconds: 0,
  mistakes: 0,
  bestSeconds: null,
  attemptFinishedAt: null,
  ...changes,
})

const detail = volcanoDetail()

export const volcanoSession = (changes: Partial<LabSession> = {}): LabSession => ({
  experiment: {
    slug: miniVolcano.slug,
    name: miniVolcano.name,
    shortDescription: miniVolcano.shortDescription,
    phenomenon: detail.phenomenon,
    estimatedMinutes: miniVolcano.estimatedMinutes,
    needsAdult: false,
    coverImage: miniVolcano.coverImage,
  },
  steps: detail.steps,
  safety: detail.safety,
  items: volcanoItems,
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
  progress: volcanoProgress(),
  coachEnabled: true,
  learning: {
    prediction: {
      question: 'What will happen when you pour in the vinegar?',
      options: [
        { id: 'nothing', text: 'Nothing: it just gets wet' },
        { id: 'foam', text: 'Foam rises and pours out' },
        { id: 'hard', text: 'It turns hard like a stone' },
      ],
      myGuess: null,
      guessedInAttempt: null,
    },
    whatIfs: volcanoWhatIfs,
  },
  ...changes,
})

/** The Device Hub slugs the bench draws, as the setup message carries them. */
export const volcanoHubDevices = [...new Set(volcanoItems.map((i) => i.hubDevice))]

/** The tray as GET /api/device-hub/tray returns it (server/db/seeds/013 and 014_hub-tray.sql), its model cut to the floor. */
export const trayHubDetail = (): HubDeviceDetail => ({
  slug: 'tray',
  name: 'Tray',
  role: 'Catches spills: the foam stays off the table',
  modelledOn: 'Mini volcano and elephant toothpaste, under the bottle',
  imageUrl: '/api/device-hub/tray/images/front-right?v=seed',
  category: { slug: 'equipment', name: 'Equipment', shelf: 'lab' },
  model: { parts: [{ id: 'floor', box: [0, -4, 0, 330, 8, 240], color: 'blue' }] },
})
