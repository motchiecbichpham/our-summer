import { describe, expect, it } from 'vitest'
import { type Fact } from '../types/simulation.js'
import { type CaseStudyObject, type DeviceObject, type ExperimentObject, type MaterialLab, type MaterialObject } from './shapes.js'
import {
  type Catalog,
  type Problem,
  validateCaseStudy,
  validateDevice,
  validateExperiment,
  validateMaterial,
} from './validate.js'

const LABS: Record<string, MaterialLab> = {
  'bottle-or-cup': { roles: ['container'], capacity: 20, model: 'bottle', description: 'A bottle.' },
  'baking-soda': { roles: ['substance'], form: 'powder', unit: 'tbsp', measure: 'tablespoon', model: 'baking-soda', description: 'A base.' },
  vinegar: { roles: ['substance'], form: 'liquid', unit: 'splash', model: 'vinegar', description: 'An acid.' },
  salt: { roles: ['substance'], form: 'powder', unit: 'tbsp', measure: 'tablespoon', model: 'salt', description: 'Salt.' },
  tablespoon: { roles: ['measure', 'stirrer'], model: 'tablespoon', description: 'A spoon.' },
  tray: { roles: ['surface'], model: 'tray', description: 'A tray.' },
}

const catalog: Catalog = {
  deviceSlugs: new Set(['gas-sensor', 'robot-controller', 'speaker', 'led-module']),
  materialSlugs: new Set(['bottle-or-cup', 'baking-soda', 'vinegar', 'salt', 'tablespoon', 'tray']),
  materialLabs: new Map(Object.entries(LABS)),
  labModels: new Set(['baking-soda', 'vinegar', 'salt']),
}

const insertGas: Fact = {
  action: 'insert',
  subject: { device: 'gas-sensor', instance: 1, anchor: null },
  target: { device: 'robot-controller', instance: 1, anchor: 'slot-1' },
}
const tightenSpeaker: Fact = { action: 'tighten', subject: { device: 'speaker', instance: 1, anchor: 'screw-1' } }

const validCase = (): CaseStudyObject => ({
  slug: 'hanoi-study-room',
  translations: {
    fr: { name: 'De l’air frais pour l’été des examens', mission: 'Fais briller le robot.' },
    vi: { name: 'Không khí trong lành cho mùa thi' },
  },
  characters: [
    {
      name: 'Minh',
      role: 'Student, 14',
      description: 'Hard-working, but sleepy by nine.',
      avatar_url: null,
      translations: { fr: { name: 'Minh', role: 'Élève, 14 ans' } },
    },
  ],
  devices: [
    { device: 'gas-sensor', quantity: 1, purpose: 'Tells Bơ how stale the air is.', translations: { fr: { purpose: 'Indique à Bơ si l’air est vicié.' } } },
    { device: 'robot-controller', quantity: 1, purpose: 'Bơ’s brain.' },
    { device: 'speaker', quantity: 1, purpose: null },
  ],
  practice: {
    start: [
      {
        action: 'attach',
        subject: { device: 'gas-sensor', instance: 1, anchor: null },
        target: { device: 'module-panel', instance: 1, anchor: 'slot-gas' },
      },
    ],
    goal: [insertGas, tightenSpeaker],
  },
})

const validExperiment = (): ExperimentObject => ({
  slug: 'mini-volcano',
  translations: { fr: { name: 'Mini volcan' }, vi: { name: 'Núi lửa mini' } },
  materials: [
    { material: 'bottle-or-cup', amount: null },
    { material: 'baking-soda', amount: '2–3 tablespoons', translations: { fr: { amount: '2 à 3 cuillères à soupe' } } },
    { material: 'vinegar', amount: null },
  ],
  steps: [{ text: 'Put baking soda in the bottle.', translations: { fr: { text: 'Mets du bicarbonate dans la bouteille.' } } }],
  safety: [{ text: 'Do it on a tray.', translations: { fr: { text: 'Fais-le sur un plateau.' }, vi: { text: 'Làm trên khay.' } } }],
  practice: {
    items: [
      { material: 'baking-soda', needed: true, quantity: 1 },
      { material: 'salt', needed: false, quantity: 1 },
      { material: 'vinegar', needed: true, quantity: 1 },
      { material: 'tablespoon', needed: true, quantity: 1 },
      { material: 'tray', needed: true, quantity: 1 },
      { material: 'bottle-or-cup', needed: true, quantity: 1 },
    ],
    start: [],
    goal: [
      { step: 1, action: 'place', subject: 'tray', target: null },
      { step: 1, action: 'place', subject: 'bottle-or-cup', target: 'tray' },
      { step: 1, action: 'add', subject: 'baking-soda', target: 'bottle-or-cup', min_units: 2, max_units: 3 },
      { step: 1, action: 'add', subject: 'vinegar', target: 'bottle-or-cup', min_units: 3, max_units: null },
    ],
    reactions: [
      { effect: 'bubbles', is_goal: true, inputs: [{ material: 'baking-soda', min_units: 2 }, { material: 'vinegar', min_units: 3 }] },
    ],
  },
  imageKeys: ['cover', 'material/bottle-or-cup/front-right'],
})

const validDevice = (): DeviceObject => ({
  slug: 'gas-sensor',
  translations: { fr: { name: 'Capteur de gaz', short_description: 'Mesure les gaz dans l’air.' } },
})

const validMaterial = (): MaterialObject => ({
  slug: 'vinegar',
  translations: { fr: { name: 'Vinaigre' }, vi: { name: 'Giấm' } },
  lab: { ...LABS.vinegar!, translations: { fr: { description: 'Un acide.' } } },
})

const paths = (problems: Problem[]) => problems.map((p) => p.path)

const caseWith = (change: (cs: CaseStudyObject) => void) => {
  const cs = validCase()
  change(cs)
  return paths(validateCaseStudy(cs, catalog))
}

const experimentWith = (change: (e: ExperimentObject) => void) => {
  const e = validExperiment()
  change(e)
  return paths(validateExperiment(e, catalog))
}

describe('validate valid objects', () => {
  it('accepts a valid case study', () => {
    expect(validateCaseStudy(validCase(), catalog)).toEqual([])
  })
  it('accepts a valid experiment', () => {
    expect(validateExperiment(validExperiment(), catalog)).toEqual([])
  })
  it('accepts a valid device', () => {
    expect(validateDevice(validDevice())).toEqual([])
  })
  it('accepts a valid material', () => {
    expect(validateMaterial(validMaterial())).toEqual([])
  })
  it('names the object in each problem', () => {
    const cs = validCase()
    cs.devices[0]!.quantity = 0
    expect(validateCaseStudy(cs, catalog)[0]?.object).toBe('case_study:hanoi-study-room')
  })
})

describe('validateCaseStudy', () => {
  it('reports a device slug that is not in the catalog', () => {
    expect(caseWith((cs) => (cs.devices[1]!.device = 'co2-sensor'))).toEqual(['devices[1].device'])
  })
  it('reports the same device twice', () => {
    expect(caseWith((cs) => (cs.devices[1]!.device = 'gas-sensor'))).toEqual(['devices[1].device'])
  })
  it('reports a quantity below 1', () => {
    expect(caseWith((cs) => (cs.devices[0]!.quantity = 0))).toEqual(['devices[0].quantity'])
  })
  it('reports a translated name that is too long', () => {
    expect(caseWith((cs) => (cs.translations.fr!.name = 'x'.repeat(81)))).toEqual(['translations.fr.name'])
  })
  it('reports a translated field that is not allowed', () => {
    expect(caseWith((cs) => Object.assign(cs.translations.fr!, { colour: 'x' }))).toEqual(['translations.fr.colour'])
  })
  it('reports a language that is not allowed', () => {
    expect(caseWith((cs) => Object.assign(cs.translations, { de: {} }))).toEqual(['translations.de'])
  })
  it('reports an empty character role', () => {
    expect(caseWith((cs) => (cs.characters[0]!.role = ''))).toEqual(['characters[0].role'])
  })
  it('reports a goal subject that is not one of the case devices', () => {
    expect(
      caseWith((cs) => (cs.practice.goal[0] = { ...insertGas, subject: { device: 'led-module', instance: 1, anchor: null } })),
    ).toEqual(['practice.goal[0].subject.device'])
  })
  it('reports a connect fact with no target', () => {
    expect(caseWith((cs) => (cs.practice.goal[0] = { action: 'connect', subject: insertGas.subject }))).toEqual([
      'practice.goal[0].target',
    ])
  })
  it('reports a tighten fact that has a target', () => {
    expect(
      caseWith((cs) => (cs.practice.goal[0] = { ...tightenSpeaker, target: { device: 'robot-controller', instance: 1, anchor: 'slot-1' } })),
    ).toEqual(['practice.goal[0].target'])
  })
  it('reports a subject instance below 1', () => {
    expect(
      caseWith((cs) => (cs.practice.goal[0] = { ...insertGas, subject: { device: 'gas-sensor', instance: 0, anchor: null } })),
    ).toEqual(['practice.goal[0].subject.instance'])
  })
  it('reports an anchor that is not a slug', () => {
    expect(
      caseWith((cs) => (cs.practice.goal[0] = { ...insertGas, subject: { device: 'gas-sensor', instance: 1, anchor: 'Bad Anchor' } })),
    ).toEqual(['practice.goal[0].subject.anchor'])
  })
  it('reports the same fact twice in goal', () => {
    expect(caseWith((cs) => (cs.practice.goal = [insertGas, structuredClone(insertGas)]))).toEqual(['practice.goal[1]'])
  })
})

describe('validateExperiment', () => {
  it('reports a safety note that is too long', () => {
    expect(experimentWith((e) => (e.safety[0]!.text = 'x'.repeat(201)))).toEqual(['safety[0].text'])
  })
  it('reports an empty amount', () => {
    expect(experimentWith((e) => (e.materials[0]!.amount = ''))).toEqual(['materials[0].amount'])
  })
  it('reports a material image key for a material the experiment does not use', () => {
    expect(experimentWith((e) => (e.imageKeys = ['material/salt/top']))).toEqual(['imageKeys[0]'])
  })
  it('reports the same material twice', () => {
    expect(experimentWith((e) => (e.materials[1]!.material = 'bottle-or-cup'))).toEqual(['materials[1].material'])
  })
  it('reports a material slug that is not in the catalog', () => {
    expect(experimentWith((e) => (e.materials[2]!.material = 'lemon'))).toEqual(['materials[2].material'])
  })
})

describe('validateExperiment: the lab', () => {
  it('reports a shelf item without lab properties', () => {
    const labs = new Map(catalog.materialLabs)
    labs.set('salt', null)
    const e = validExperiment()
    expect(paths(validateExperiment(e, { ...catalog, materialLabs: labs }))).toEqual(['practice.items[1].material'])
  })
  it('reports a substance whose measure is not on the shelf', () => {
    expect(experimentWith((e) => e.practice.items.splice(3, 1))).toEqual(['practice.items[0].material', 'practice.items[1].material'])
  })
  it('reports a goal row for a step the experiment does not have', () => {
    expect(experimentWith((e) => (e.practice.goal[0]!.step = 2))).toEqual(['practice.goal[0].step'])
  })
  it('reports an add of something that is not a substance, or into something that is not a container', () => {
    expect(experimentWith((e) => (e.practice.goal[2]!.subject = 'tray'))).toEqual(['practice.goal[2].subject', 'practice.reactions[0].inputs[0]'])
    expect(experimentWith((e) => (e.practice.goal[2]!.target = 'tray'))).toEqual([
      'practice.goal[2].target',
      'practice.reactions[0].inputs',
    ])
  })
  it('reports a place onto something that is not a surface', () => {
    expect(experimentWith((e) => (e.practice.goal[1]!.target = 'tablespoon'))).toEqual(['practice.goal[1].target'])
  })
  it('reports a goal subject that is not on the shelf', () => {
    expect(experimentWith((e) => (e.practice.goal[3]!.subject = 'lemon'))).toEqual(['practice.goal[3].subject', 'practice.reactions[0].inputs[1]'])
  })
  it('reports no goal reaction, or two', () => {
    expect(experimentWith((e) => (e.practice.reactions[0]!.is_goal = false))).toEqual(['practice.reactions'])
    expect(
      experimentWith((e) => e.practice.reactions.push(structuredClone(e.practice.reactions[0]!))),
    ).toEqual(['practice.reactions'])
  })
  it('reports a goal reaction its goal rows cannot reach', () => {
    expect(experimentWith((e) => (e.practice.reactions[0]!.inputs[0]!.min_units = 4))).toEqual([
      'practice.reactions[0].inputs[0].min_units',
    ])
  })
  it('reports a goal reaction whose inputs go into different containers', () => {
    expect(experimentWith((e) => (e.practice.goal[2]!.instance = 1))).toEqual([])
    expect(
      experimentWith((e) => {
        e.practice.items.find((i) => i.material === 'bottle-or-cup')!.quantity = 2
        e.practice.goal[2]!.instance = 2
        e.practice.goal[3]!.instance = 1
      }),
    ).toEqual(['practice.reactions[0].inputs'])
  })
  it('reports an instance past the shelf quantity, or on a place', () => {
    expect(experimentWith((e) => (e.practice.goal[2]!.instance = 2))).toEqual(['practice.goal[2].instance'])
    expect(experimentWith((e) => (e.practice.goal[0]!.instance = 1))).toEqual(['practice.goal[0].instance'])
  })
  it('reports a reaction colour that is not a 3D colour token', () => {
    expect(experimentWith((e) => (e.practice.reactions[0]!.colour_token = '#ff0000'))).toEqual([
      'practice.reactions[0].colour_token',
    ])
  })
  it('reports a start fact that adds a substance', () => {
    expect(
      experimentWith((e) => (e.practice.start = [
        { action: 'add', subject: { item: 'salt' }, target: { item: 'bottle-or-cup', instance: 1 }, units: 1, seq: 1 },
      ])),
    ).toEqual(['practice.start[0].action'])
  })
})

describe('validateDevice and validateMaterial', () => {
  it('reports a lab description that is too long, and a measure without the measure role', () => {
    const m = validMaterial()
    m.lab!.description = 'x'.repeat(201)
    m.lab!.measure = 'tray'
    expect(paths(validateMaterial(m, catalog))).toEqual(['lab.description', 'lab.measure'])
  })
  it('reports a lab model that is neither built in nor on the Device Hub lab shelf', () => {
    const m = validMaterial()
    m.lab!.model = 'hydrogen-peroxide'
    expect(paths(validateMaterial(m, catalog))).toEqual(['lab.model'])
  })
  it('accepts a built-in lab model and a lab-shelf hub model', () => {
    expect(validateMaterial(validMaterial(), catalog)).toEqual([])
    const m = validMaterial()
    m.lab!.model = 'bottle'
    expect(validateMaterial(m, catalog)).toEqual([])
  })
  it('reports a device short description that is too long', () => {
    const d = validDevice()
    d.translations.fr!.short_description = 'x'.repeat(161)
    expect(paths(validateDevice(d))).toEqual(['translations.fr.short_description'])
  })
  it('reports a material translation field that is not allowed', () => {
    const m = validMaterial()
    Object.assign(m.translations.fr!, { short_description: 'x' })
    expect(paths(validateMaterial(m))).toEqual(['translations.fr.short_description'])
  })
})
