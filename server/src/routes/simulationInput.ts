// Validates the bodies of the simulation routes. Devices are checked against the case in the db layer.
import { type BoardInput } from '../db/simulation.js'
import { FACT_ACTIONS, TARGET_ACTIONS, type Fact, type FactAction, type FactEnd } from '../types/simulation.js'

export const MAX_FACTS = 200
export const MAX_BOARD_BYTES = 32 * 1024
export const MAX_SECONDS = 3600
export const MAX_MISTAKES = 100

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string }

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const intIn = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max

/** `{ "seconds": 0…3600 }` */
export function parseTick(body: unknown): Parsed<number> {
  if (!isRecord(body) || !intIn(body.seconds, 0, MAX_SECONDS)) {
    return { ok: false, error: `seconds must be an integer from 0 to ${MAX_SECONDS}` }
  }
  return { ok: true, value: body.seconds }
}

function parseEnd(value: unknown): FactEnd | null {
  if (!isRecord(value)) return null
  const { device, instance, anchor } = value
  if (typeof device !== 'string' || !SLUG.test(device) || device.length > 60) return null
  if (!intIn(instance, 1, 99)) return null
  if (anchor !== null && anchor !== undefined && (typeof anchor !== 'string' || !SLUG.test(anchor) || anchor.length > 40)) {
    return null
  }
  return { device, instance, anchor: typeof anchor === 'string' ? anchor : null }
}

export function parseFact(value: unknown): Fact | null {
  if (!isRecord(value)) return null
  const action = value.action
  if (typeof action !== 'string' || !(FACT_ACTIONS as readonly string[]).includes(action)) return null
  const subject = parseEnd(value.subject)
  if (!subject) return null
  const needsTarget = TARGET_ACTIONS.includes(action as FactAction)
  if (!needsTarget) {
    return value.target === undefined || value.target === null ? { action: action as FactAction, subject } : null
  }
  const target = parseEnd(value.target)
  if (!target || target.anchor === null) return null
  return { action: action as FactAction, subject, target }
}

/** `{ boardVersion, board: [facts], seconds, mistakes }` */
export function parseBoard(body: unknown): Parsed<BoardInput> {
  if (!isRecord(body)) return { ok: false, error: 'Expected an object' }
  if (!intIn(body.boardVersion, 0, 2 ** 31 - 1)) return { ok: false, error: 'boardVersion must be an integer ≥ 0' }
  if (!intIn(body.seconds, 0, MAX_SECONDS)) return { ok: false, error: `seconds must be an integer from 0 to ${MAX_SECONDS}` }
  if (!intIn(body.mistakes, 0, MAX_MISTAKES)) return { ok: false, error: `mistakes must be an integer from 0 to ${MAX_MISTAKES}` }
  if (!Array.isArray(body.board)) return { ok: false, error: 'board must be a list of facts' }
  if (body.board.length > MAX_FACTS) return { ok: false, error: `At most ${MAX_FACTS} facts` }
  if (Buffer.byteLength(JSON.stringify(body.board)) > MAX_BOARD_BYTES) return { ok: false, error: 'The board is too large' }
  const board: Fact[] = []
  for (const item of body.board) {
    const fact = parseFact(item)
    if (!fact) return { ok: false, error: 'Invalid fact' }
    board.push(fact)
  }
  return {
    ok: true,
    value: { boardVersion: body.boardVersion, board, seconds: body.seconds, mistakes: body.mistakes },
  }
}
