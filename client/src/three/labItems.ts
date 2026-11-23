// The lab's 3D models and table spots, outside the three.js chunk, so the page and tests can check items without
// loading three. `material.lab.model` names one of these keys. A model built from a Device Hub model names the hub
// device (`hub`); the others are built in code in `lab/items.ts`. `labItems.test.ts` keeps both lists in step.
import { type LabSpot } from '../api/types'

export type LabModelInfo = { hub: string | null }

export const LAB_MODELS = {
  bottle: { hub: null },
  tablespoon: { hub: null },
  tray: { hub: null },
  'baking-soda': { hub: 'baking-soda' },
  salt: { hub: 'table-salt' },
  vinegar: { hub: 'vinegar' },
  'food-colouring': { hub: 'food-colouring' },
  'dish-soap': { hub: 'dish-soap' },
} as const satisfies Record<string, LabModelInfo>

export type LabModelKey = keyof typeof LAB_MODELS

export const isLabModel = (key: string): key is LabModelKey => key in LAB_MODELS

/** The hub devices a set of models needs, to load before the bench is built. */
export const hubModelsFor = (keys: string[]): string[] => [
  ...new Set(keys.filter(isLabModel).flatMap((k): string[] => (LAB_MODELS[k].hub ? [LAB_MODELS[k].hub] : []))),
]

/** Where each spot is on the table top, in model units (x right, z towards the viewer). */
export const LAB_SPOT_AT: Record<LabSpot, [x: number, z: number]> = {
  'table-left': [-300, 70],
  'table-centre': [0, 70],
  'table-right': [300, 70],
  'table-back-left': [-170, -150],
  'table-back-right': [170, -150],
}
