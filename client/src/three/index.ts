import { Group } from 'three'
import { fetchHubDevice } from '../api/deviceHub'
import { type HubModel, type LabRole } from '../api/types'
import { CoachFigure, type CoachFigureOptions } from './CoachFigure'
import { buildHubModel } from './hubModel'
import { ARDUINO_STARTER, buildArduinoStarterKit } from './kits/arduinoStarter'
import { butterBot } from './kits/butterBot'
import { KIT_HUB_MODELS } from './kitSlugs'
import { KitViewer, type KitViewerOptions } from './KitViewer'
import type { LabBench } from './lab/LabBench'
import { SimulationBoard, type SimulationBoardOptions } from './SimulationBoard'
import { type KitDefinition } from './types'

const kits: Record<string, KitDefinition | Promise<KitDefinition>> = { [butterBot.slug]: butterBot }
const HUB_KITS: Record<string, (models: Record<string, HubModel>) => KitDefinition> = {
  [ARDUINO_STARTER]: buildArduinoStarterKit,
}

/** A kit's 3D definition. Kits built from Device Hub models load those models once, then come from the cache. */
export async function loadKit(kitSlug: string): Promise<KitDefinition> {
  const known = kits[kitSlug]
  if (known) return known
  const build = HUB_KITS[kitSlug]
  if (!build) throw new Error(`No 3D models for kit "${kitSlug}"`)
  const slugs = [...new Set(Object.values(KIT_HUB_MODELS[kitSlug] ?? {}))]
  const loading = Promise.all(slugs.map(async (slug) => [slug, (await fetchHubDevice(slug, 'en')).model] as const))
    .then((entries) => build(Object.fromEntries(entries)))
  kits[kitSlug] = loading
  loading.catch(() => {
    delete kits[kitSlug]
  })
  return loading
}

export async function createKitViewer(container: HTMLElement, kitSlug: string, options: KitViewerOptions) {
  return new KitViewer(container, await loadKit(kitSlug), options)
}

export async function createSimulationBoard(container: HTMLElement, kitSlug: string, options: Omit<SimulationBoardOptions, 'kit'>) {
  const kit = await loadKit(kitSlug)
  if (!kit.board) throw new Error(`No simulation board for kit "${kitSlug}"`)
  return new SimulationBoard(container, { ...options, kit })
}

export function createCoachFigure(container: HTMLElement, options: CoachFigureOptions) {
  return new CoachFigure(container, options)
}

export type { CoachFigure, KitViewer, LabBench, SimulationBoard }

/**
 * The lab bench. Every item is drawn with its Device Hub object, whose models load first. A model that fails to
 * load is drawn as a plain jar instead, so the lab still works.
 */
export async function createLabBench(
  container: HTMLElement,
  items: { hubDevice: string; roles: LabRole[] }[],
  reducedMotion: boolean,
) {
  const entries = await Promise.all(
    [...new Set(items.map((i) => i.hubDevice))].map(async (slug) => {
      try {
        return [[slug, (await fetchHubDevice(slug, 'en')).model] as const]
      } catch {
        return []
      }
    }),
  )
  // Its own chunk, so the case pages don't download the lab.
  const { LabBench } = await import('./lab/LabBench')
  const roles = Object.fromEntries(items.map((i) => [i.hubDevice, i.roles]))
  return new LabBench(container, { reducedMotion, hubModels: Object.fromEntries(entries.flat()), roles })
}

export function createHubViewer(container: HTMLElement, options: KitViewerOptions) {
  const devices: KitDefinition['devices'] = {}
  const viewer = new KitViewer(container, { slug: 'device-hub', devices, views: [], build: () => new Group() }, options)
  return {
    viewer,
    show(slug: string, model: HubModel) {
      devices[slug] ??= { build: (builder) => buildHubModel(builder, model) }
      return viewer.showDevice(slug)
    },
  }
}

export type HubViewer = ReturnType<typeof createHubViewer>
