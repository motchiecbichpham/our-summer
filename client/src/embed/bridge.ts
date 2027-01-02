// The postMessage protocol between the mobile app and the 3D embed page (client/embed.html). Pure TypeScript, so
// the mobile app shares it through mobile/src/shared/index.ts. Every message is JSON with the protocol version `v`;
// a message of another version, an unknown type or a missing field parses to null and is ignored.
//
// The scene only draws what it is told, reports what was tapped and says what is under a point; every rule stays
// with the app.
import {
  LAB_EFFECTS,
  LAB_ROLES,
  LAB_SPOTS,
  type HubModel,
  type LabEffect,
  type LabRef,
  type LabRole,
  type LabSpot,
} from '../api/types'
import { CAMERA_VIEWS, isBenchSolid, type BenchContainer, type BenchPlaced, type BenchView, type CameraView } from '../three/lab/benchTypes'

export const BRIDGE_VERSION = 1

/** From the app to the scene. */
export type ToScene =
  /** The Device Hub models and lab roles of the shelf, so the scene calls no API. Mounts (or remounts) the bench. */
  | {
      v: 1
      type: 'setup'
      hubModels: Record<string, HubModel>
      roles: Record<string, LabRole[]>
      reducedMotion: boolean
    }
  | { v: 1; type: 'bench'; bench: BenchView }
  | { v: 1; type: 'camera'; view: CameraView }
  /** Plays a reaction in a container, as `LabBench.react`. `instant` shows its end state (a reload). */
  | { v: 1; type: 'effect'; key: string; effect: LabEffect; strength: 'weak' | 'full'; tint: string | null; instant: boolean }
  /** Flashes items or spots red (a warning). */
  | { v: 1; type: 'flash'; keys: string[] }
  | { v: 1; type: 'stir'; key: string }
  /** Removes the reactions drawn in these containers (a restart). */
  | { v: 1; type: 'clear'; keys: string[] }
  /** Flies the camera to an item ("Look closer"). */
  | { v: 1; type: 'look'; key: string }
  /** Asks what is under a point of the page (a drag in the app); answered with `probe-result` and the same `id`. */
  | { v: 1; type: 'probe'; id: number; x: number; y: number }

/** From the scene to the app. */
export type FromScene =
  /** The bench is mounted and draws. */
  | { v: 1; type: 'ready' }
  /** An item on the bench was tapped. */
  | { v: 1; type: 'pick'; ref: LabRef }
  /** An empty table spot was tapped. */
  | { v: 1; type: 'pick-spot'; spot: LabSpot }
  /** WebGL or the scene failed: the app shows its 2D bench instead. */
  | { v: 1; type: 'error'; message: string }
  /** The item key or spot under a probed point, or null. */
  | { v: 1; type: 'probe-result'; id: number; key: string | null }

export type BridgeMessage = ToScene | FromScene

type Fields = Record<string, unknown>

const isObject = (x: unknown): x is Fields => typeof x === 'object' && x !== null && !Array.isArray(x)
const isString = (x: unknown): x is string => typeof x === 'string'
const isBoolean = (x: unknown): x is boolean => typeof x === 'boolean'
const isNumber = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const isStringOrNull = (x: unknown): x is string | null => x === null || isString(x)
const isStrings = (x: unknown): x is string[] => Array.isArray(x) && x.every(isString)
const isOneOf =
  <T extends string>(values: readonly T[]) =>
  (x: unknown): x is T =>
    typeof x === 'string' && (values as readonly string[]).includes(x)

const isSpot = isOneOf(LAB_SPOTS)
const isEffect = isOneOf(LAB_EFFECTS)
const isRole = isOneOf(LAB_ROLES)
const isCameraView = isOneOf(CAMERA_VIEWS)
const isStrength = isOneOf(['weak', 'full'] as const)

const isRecordOf = <T>(x: unknown, isValue: (v: unknown) => v is T): x is Record<string, T> =>
  isObject(x) && Object.values(x).every(isValue)

const isHubModel = (x: unknown): x is HubModel =>
  isObject(x) && Array.isArray(x.parts) && x.parts.every(isObject) && (x.markers === undefined || Array.isArray(x.markers))

const isRef = (x: unknown): x is LabRef => isObject(x) && isString(x.item) && Number.isInteger(x.instance)

const isPlaced = (x: unknown): x is BenchPlaced =>
  isObject(x) &&
  isString(x.key) &&
  isString(x.hubDevice) &&
  isObject(x.at) &&
  (isSpot(x.at.spot) || isString(x.at.on))

const isContainer = (x: unknown): x is BenchContainer =>
  isObject(x) && isString(x.key) && isNumber(x.fill) && isStringOrNull(x.tint) && isBoolean(x.powder) && isBoolean(x.wrong) &&
  (x.solids === undefined || (isStrings(x.solids) && x.solids.every(isBenchSolid)))

const isBenchView = (x: unknown): x is BenchView =>
  isObject(x) &&
  Array.isArray(x.placed) &&
  x.placed.every(isPlaced) &&
  Array.isArray(x.containers) &&
  x.containers.every(isContainer) &&
  isStrings(x.glow) &&
  isStringOrNull(x.highlight)

/** The fields each message type needs, checked after `v` and `type`. */
const CHECKS: Record<BridgeMessage['type'], (m: Fields) => boolean> = {
  setup: (m) =>
    isRecordOf(m.hubModels, isHubModel) &&
    isRecordOf(m.roles, (r): r is LabRole[] => Array.isArray(r) && r.every(isRole)) &&
    isBoolean(m.reducedMotion),
  bench: (m) => isBenchView(m.bench),
  camera: (m) => isCameraView(m.view),
  effect: (m) => isString(m.key) && isEffect(m.effect) && isStrength(m.strength) && isStringOrNull(m.tint) && isBoolean(m.instant),
  flash: (m) => isStrings(m.keys),
  stir: (m) => isString(m.key),
  clear: (m) => isStrings(m.keys),
  look: (m) => isString(m.key),
  probe: (m) => Number.isInteger(m.id) && isNumber(m.x) && isNumber(m.y),
  ready: () => true,
  pick: (m) => isRef(m.ref),
  'pick-spot': (m) => isSpot(m.spot),
  error: (m) => isString(m.message),
  'probe-result': (m) => Number.isInteger(m.id) && isStringOrNull(m.key),
}

const isMessageType = (x: unknown): x is BridgeMessage['type'] => typeof x === 'string' && Object.prototype.hasOwnProperty.call(CHECKS, x)

/** A bridge message from its JSON text, or null for anything else. Never throws. */
export function parseBridgeMessage(raw: string): FromScene | ToScene | null {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isObject(data) || data.v !== BRIDGE_VERSION || !isMessageType(data.type)) return null
  return CHECKS[data.type](data) ? (data as BridgeMessage) : null
}
