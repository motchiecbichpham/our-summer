// The seeded experiments (server/db/seeds/009, 019, 020, 021, 041) as the API returns them (English).
import { type ExperimentDetail, type ExperimentSummary, type MaterialOption, type RecallView } from '../shared'

const cover = (slug: string, alt: string) => ({ url: `/api/experiments/${slug}/images/cover?v=seed`, alt })

export const miniVolcano: ExperimentSummary = {
  id: 1,
  slug: 'mini-volcano',
  name: 'Mini volcano',
  shortDescription: 'Mix baking soda and vinegar in a bottle and watch coloured foam "lava" pour out.',
  coverImage: cover('mini-volcano', 'A bottle overflowing with coloured foam on a tray'),
  topic: 'acid_base',
  ageGroup: 'primary',
  difficulty: 1,
  estimatedMinutes: 15,
  stepCount: 3,
  materials: [
    { slug: 'bottle-or-cup', name: 'Bottle or cup', kind: 'equipment' },
    { slug: 'baking-soda', name: 'Baking soda', kind: 'ingredient' },
    { slug: 'food-colouring', name: 'Food colouring', kind: 'ingredient' },
    { slug: 'dish-soap', name: 'Dish soap', kind: 'ingredient' },
    { slug: 'vinegar', name: 'Vinegar', kind: 'ingredient' },
  ],
}

export const redCabbage: ExperimentSummary = {
  id: 2,
  slug: 'red-cabbage-indicator',
  name: 'Red cabbage colour change',
  shortDescription:
    'Purple red cabbage juice turns pink, blue or green: find out which kitchen liquids are acids and which are bases.',
  coverImage: cover('red-cabbage-indicator', 'A row of clear cups of cabbage juice, from pink to purple to green'),
  topic: 'colour_change',
  ageGroup: 'primary',
  difficulty: 1,
  estimatedMinutes: 20,
  stepCount: 4,
  materials: [
    { slug: 'red-cabbage-juice', name: 'Red cabbage juice', kind: 'ingredient' },
    { slug: 'bottle-or-cup', name: 'Bottle or cup', kind: 'equipment' },
    { slug: 'water', name: 'Water', kind: 'ingredient' },
    { slug: 'vinegar', name: 'Vinegar', kind: 'ingredient' },
    { slug: 'lemon-juice', name: 'Lemon juice', kind: 'ingredient' },
    { slug: 'baking-soda', name: 'Baking soda', kind: 'ingredient' },
  ],
}

export const elephantToothpaste: ExperimentSummary = {
  id: 3,
  slug: 'elephant-toothpaste',
  name: 'Elephant toothpaste',
  shortDescription: 'Pour yeast into hydrogen peroxide and soap, and a huge warm column of foam shoots out of the bottle.',
  coverImage: cover('elephant-toothpaste', 'A tall column of coloured foam rising out of a plastic bottle on a tray'),
  topic: 'gases',
  ageGroup: 'primary',
  difficulty: 2,
  estimatedMinutes: 20,
  stepCount: 4,
  materials: [
    { slug: 'safety-goggles', name: 'Safety goggles', kind: 'equipment' },
    { slug: 'tray', name: 'Tray', kind: 'equipment' },
    { slug: 'bottle-or-cup', name: 'Bottle or cup', kind: 'equipment' },
    { slug: 'hydrogen-peroxide', name: 'Hydrogen peroxide 3%', kind: 'ingredient' },
    { slug: 'dish-soap', name: 'Dish soap', kind: 'ingredient' },
    { slug: 'food-colouring', name: 'Food colouring', kind: 'ingredient' },
    { slug: 'dry-yeast', name: 'Dry yeast', kind: 'ingredient' },
    { slug: 'water', name: 'Water', kind: 'ingredient' },
  ],
}

export const rainbowMilkSummary: ExperimentSummary = {
  id: 4,
  slug: 'rainbow-milk',
  name: 'Rainbow milk',
  shortDescription: 'Drop food colouring on milk, touch it with a soapy cotton swab, and watch the colours swirl away.',
  coverImage: cover('rainbow-milk', 'Swirls of red, yellow, green and blue food colouring on a plate of milk'),
  topic: 'mixtures',
  ageGroup: 'primary',
  difficulty: 1,
  estimatedMinutes: 10,
  stepCount: 4,
  materials: [
    { slug: 'shallow-plate', name: 'Shallow plate', kind: 'equipment' },
    { slug: 'whole-milk', name: 'Whole milk', kind: 'ingredient' },
    { slug: 'food-colouring', name: 'Food colouring', kind: 'ingredient' },
    { slug: 'dish-soap', name: 'Dish soap', kind: 'ingredient' },
    { slug: 'cotton-swab', name: 'Cotton swab', kind: 'equipment' },
  ],
}

export const experimentList = (items: ExperimentSummary[], page = 1, totalPages = 1, total = items.length) => ({
  items,
  page,
  pageSize: 12,
  total,
  totalPages,
})

/** The materials the Material filter offers (the distinct ones of the four experiments). */
export const materialOptions: MaterialOption[] = [
  { slug: 'baking-soda', name: 'Baking soda', kind: 'ingredient' },
  { slug: 'vinegar', name: 'Vinegar', kind: 'ingredient' },
  { slug: 'whole-milk', name: 'Whole milk', kind: 'ingredient' },
]

/** The mini volcano's recall round 1 (server/db/seeds/041_lab-learning.sql). */
export const volcanoRecall: RecallView = {
  round: 1,
  questions: [
    {
      id: 'which-gas',
      text: 'Which gas makes the bubbles?',
      options: [
        { id: 'oxygen', text: 'Oxygen' },
        { id: 'carbon-dioxide', text: 'Carbon dioxide' },
        { id: 'steam', text: 'Steam' },
      ],
    },
    {
      id: 'soap-job',
      text: 'What does the dish soap do?',
      options: [
        { id: 'colour', text: 'It gives the colour' },
        { id: 'traps-gas', text: 'It traps the gas in foam' },
        { id: 'heat', text: 'It makes the mix hot' },
      ],
    },
  ],
}

/** The mini volcano as the detail endpoint returns it for a student with no guess and no finish. */
export const volcanoDetail = (changes: Partial<ExperimentDetail> = {}): ExperimentDetail => ({
  id: miniVolcano.id,
  slug: miniVolcano.slug,
  name: miniVolcano.name,
  shortDescription: miniVolcano.shortDescription,
  coverImage: miniVolcano.coverImage,
  topic: miniVolcano.topic,
  ageGroup: miniVolcano.ageGroup,
  difficulty: miniVolcano.difficulty,
  estimatedMinutes: miniVolcano.estimatedMinutes,
  phenomenon:
    'The foam "lava" rises and pours out. The vinegar reacts with the baking soda and makes carbon dioxide (CO2) gas, which forms bubbles. The dish soap traps the gas in lots of foam, so it rises and overflows like a volcano.',
  needsAdult: false,
  hasLab: true,
  materials: [
    { ...miniVolcano.materials[0], quantity: null, unit: null, amount: null, images: [] },
    { ...miniVolcano.materials[1], quantity: null, unit: null, amount: '2–3 tablespoons', images: [] },
    { ...miniVolcano.materials[2], quantity: null, unit: null, amount: 'A few drops', images: [] },
    { ...miniVolcano.materials[3], quantity: null, unit: null, amount: 'A little', images: [] },
    { ...miniVolcano.materials[4], quantity: null, unit: null, amount: null, images: [] },
  ],
  steps: [
    { position: 1, text: 'Put 2–3 tablespoons of baking soda in the bottle.' },
    { position: 2, text: 'Add a few drops of food colouring and a little dish soap.' },
    { position: 3, text: 'Slowly pour in the vinegar.' },
  ],
  safety: [
    { position: 1, text: 'Do it on a tray or in the sink: the foam spills over.' },
    { position: 2, text: 'Keep the vinegar away from your eyes. If it splashes, rinse with water.' },
    { position: 3, text: "Don't drink or taste the mixture." },
    { position: 4, text: 'Food colouring can stain: wear old clothes.' },
  ],
  learnerCount: 0,
  myStatus: null,
  prediction: {
    question: 'What will happen when you pour in the vinegar?',
    options: [
      { id: 'nothing', text: 'Nothing: it just gets wet' },
      { id: 'foam', text: 'Foam rises and pours out' },
      { id: 'hard', text: 'It turns hard like a stone' },
    ],
    myGuess: null,
    correctOptionId: null,
  },
  recall: null,
  ...changes,
})
