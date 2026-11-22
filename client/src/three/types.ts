import type * as THREE from 'three'
import { type AnchorKind } from './kitSlugs'
import { type ModelBuilder } from './parts'

export type KitView = {
  id: string
  target: [number, number, number]
  dist: number
  yaw: number
  pitch: number
}

export type KitDevice = {
  build: (builder: ModelBuilder) => THREE.Group
  yaw?: number
  pitch?: number
  anchors?: KitAnchor[]
  piece?: (builder: ModelBuilder) => THREE.Group
}

export type KitAnchor = {
  id: string
  kind: AnchorKind
  position: [number, number, number]
  normal?: [number, number, number]
}

export type KitScenery = {
  build: (builder: ModelBuilder) => THREE.Group
  anchors: KitAnchor[]
  position: [number, number, number]
  rotation: [number, number, number]
}

export type KitBoard = {
  mat: (builder: ModelBuilder) => THREE.Group
  base: string
  basePosition: [number, number, number]
  scenery: Record<string, KitScenery>
  view: { target: [number, number, number]; dist: number; yaw: number; pitch: number }
}

export type KitDefinition = {
  slug: string
  devices: Record<string, KitDevice>
  views: KitView[]
  build: (viewId: string, builder: ModelBuilder) => THREE.Group
  board?: KitBoard
}
