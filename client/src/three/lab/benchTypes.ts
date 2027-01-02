// What the lab bench is told to draw. Pure types (no three.js), so the web page, the mobile app and the embed
// bridge (client/src/embed/bridge.ts) share them; LabBench.ts re-exports them.
import { type LabEffect, type LabSpot } from '../../api/types'

export type BenchPlaced = {
  key: string
  /** The Device Hub object it is drawn with. */
  hubDevice: string
  /** A table spot, or the key of the surface it stands on. */
  at: { spot: LabSpot } | { on: string }
}

/** The materials drawn as things inside a container (three/lab/solids.ts); the rest only fill and colour it. */
export const BENCH_SOLIDS = [
  'raw-egg', 'naked-egg', 'raisins', 'chalk', 'crushed-chalk', 'copper-wire', 'steel-wool', 'ice-cubes',
  'wooden-stick', 'thermometer', 'pencil-electrodes', 'balloon', 'ground-pepper', 'washable-marker',
] as const
export type BenchSolid = (typeof BENCH_SOLIDS)[number]
export const isBenchSolid = (item: string): item is BenchSolid => (BENCH_SOLIDS as readonly string[]).includes(item)

/** Gas effects: adding more plays them again, weaker. The others leave a result that stays. */
export const GAS_EFFECTS: readonly LabEffect[] = ['bubbles', 'foam', 'fizz']

export type BenchContainer = {
  key: string
  /** How full it is, from 0 to 1. */
  fill: number
  /** A `--color-3d-*` token for the mix's colour, or null. */
  tint: string | null
  /** Only powders inside: drawn as a heap rather than a liquid. */
  powder: boolean
  wrong: boolean
  /** The solid things in it (missing from an older app). */
  solids?: BenchSolid[]
}

export type BenchView = {
  placed: BenchPlaced[]
  containers: BenchContainer[]
  /** Spots and items that glow (possible targets while dragging). */
  glow: string[]
  highlight: string | null
}

export const CAMERA_VIEWS = ['front', 'top', 'reset'] as const
export type CameraView = (typeof CAMERA_VIEWS)[number]
