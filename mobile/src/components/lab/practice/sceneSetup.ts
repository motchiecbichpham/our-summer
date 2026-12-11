// What the scene needs to mount (the bridge's `setup`): the Device Hub models of the shelf, the lab roles, and
// reduced motion. The embed calls no API, so the app fetches the models, as the web's createLabBench does.
import { AccessibilityInfo } from 'react-native'

import { fetchHubDevice } from '../../../api/deviceHub'
import { BRIDGE_VERSION, type HubModel, type LabItem, type ToScene } from '../../../shared'

export type SceneSetup = Extract<ToScene, { type: 'setup' }>

/** The system's "reduce motion"; false where it can't be read. */
export async function readReducedMotion(): Promise<boolean> {
  try {
    return await AccessibilityInfo.isReduceMotionEnabled()
  } catch {
    return false
  }
}

/** A model that fails to load is left out: the scene draws that item as a plain jar. */
async function modelOf(slug: string): Promise<[string, HubModel][]> {
  try {
    return [[slug, (await fetchHubDevice(slug, 'en')).model]]
  } catch {
    return []
  }
}

export async function buildSetup(items: LabItem[]): Promise<SceneSetup> {
  const slugs = [...new Set(items.map((i) => i.hubDevice))]
  const [models, reducedMotion] = await Promise.all([Promise.all(slugs.map(modelOf)), readReducedMotion()])
  return {
    v: BRIDGE_VERSION,
    type: 'setup',
    hubModels: Object.fromEntries(models.flat()),
    roles: Object.fromEntries(items.map((i) => [i.hubDevice, i.roles])),
    reducedMotion,
  }
}
