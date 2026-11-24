// The lab's 3D models and table spots, outside the three.js chunk, so the page and tests can check items without
// loading three. `material.lab.model` is either a model built in code (`LAB_BUILT_IN_MODELS`, drawn by
// `lab/items.ts`) or the slug of a Device Hub device, whose model the bench loads from the hub API.
import { LAB_BUILT_IN_MODELS, type LabBuiltInModel, type LabSpot } from '../api/types'

export const isBuiltInModel = (key: string): key is LabBuiltInModel =>
  (LAB_BUILT_IN_MODELS as readonly string[]).includes(key)

/** The hub devices a set of models needs, to load before the bench is built: every model not built in code. */
export const hubModelsFor = (keys: string[]): string[] => [...new Set(keys.filter((k) => !isBuiltInModel(k)))]

/** Where each spot is on the table top, in model units (x right, z towards the viewer). */
export const LAB_SPOT_AT: Record<LabSpot, [x: number, z: number]> = {
  'table-left': [-300, 70],
  'table-centre': [0, 70],
  'table-right': [300, 70],
  'table-back-left': [-170, -150],
  'table-back-right': [170, -150],
}
