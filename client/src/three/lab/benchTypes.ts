// What the lab bench is told to draw. Pure types (no three.js), so the web page, the mobile app and the embed
// bridge (client/src/embed/bridge.ts) share them; LabBench.ts re-exports them.
import { type LabSpot } from '../../api/types'

export type BenchPlaced = {
  key: string
  /** The Device Hub object it is drawn with. */
  hubDevice: string
  /** A table spot, or the key of the surface it stands on. */
  at: { spot: LabSpot } | { on: string }
}

export type BenchContainer = {
  key: string
  /** How full it is, from 0 to 1. */
  fill: number
  /** A `--color-3d-*` token for the mix's colour, or null. */
  tint: string | null
  /** Only powders inside: drawn as a heap rather than a liquid. */
  powder: boolean
  wrong: boolean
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
