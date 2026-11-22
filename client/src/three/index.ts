import { CoachFigure, type CoachFigureOptions } from './CoachFigure'
import { butterBot } from './kits/butterBot'
import { KitViewer, type KitViewerOptions } from './KitViewer'
import { SimulationBoard, type SimulationBoardOptions } from './SimulationBoard'
import { type KitDefinition } from './types'

const kits: Record<string, KitDefinition> = { [butterBot.slug]: butterBot }

export function createKitViewer(container: HTMLElement, kitSlug: string, options: KitViewerOptions) {
  const kit = kits[kitSlug]
  if (!kit) throw new Error(`No 3D models for kit "${kitSlug}"`)
  return new KitViewer(container, kit, options)
}

export function createSimulationBoard(container: HTMLElement, kitSlug: string, options: Omit<SimulationBoardOptions, 'kit'>) {
  const kit = kits[kitSlug]
  if (!kit?.board) throw new Error(`No simulation board for kit "${kitSlug}"`)
  return new SimulationBoard(container, { ...options, kit })
}

export function createCoachFigure(container: HTMLElement, options: CoachFigureOptions) {
  return new CoachFigure(container, options)
}

export type { CoachFigure, KitViewer, SimulationBoard }
