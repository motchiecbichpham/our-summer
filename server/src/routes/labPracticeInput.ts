import { type BenchInput } from '../db/labPractice.js'
import { LAB_SPOTS, type LabFact, type LabRef, type LabSpot } from '../types/labPractice.js'
import { SLUG } from './shared/params.js'

export const MAX_LAB_FACTS = 100
export const MAX_BENCH_BYTES = 16 * 1024
export const MAX_SECONDS = 3600
const MAX_UNITS = 999
const MAX_SEQ = 100_000

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string }

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const intIn = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max
const isSlug = (v: unknown): v is string => typeof v === 'string' && v.length <= 60 && SLUG.test(v)

function parseRef(value: unknown): LabRef | null {
  if (!isRecord(value) || !isSlug(value.item) || !intIn(value.instance, 1, 99)) return null
  return { item: value.item, instance: value.instance }
}

/** The shape of one fact. Whether its items belong to the experiment is checked against the rules when saving. */
export function parseLabFact(value: unknown): LabFact | null {
  if (!isRecord(value)) return null
  switch (value.action) {
    case 'place': {
      const subject = parseRef(value.subject)
      if (!subject || !isRecord(value.target)) return null
      if ('spot' in value.target) {
        const spot = value.target.spot
        if (typeof spot !== 'string' || !(LAB_SPOTS as readonly string[]).includes(spot)) return null
        return { action: 'place', subject, target: { spot: spot as LabSpot } }
      }
      const target = parseRef(value.target)
      return target ? { action: 'place', subject, target } : null
    }
    case 'add': {
      const target = parseRef(value.target)
      if (!target || !isRecord(value.subject) || !isSlug(value.subject.item)) return null
      if (!intIn(value.units, 1, MAX_UNITS) || !intIn(value.seq, 1, MAX_SEQ)) return null
      return { action: 'add', subject: { item: value.subject.item }, target, units: value.units, seq: value.seq }
    }
    case 'stir': {
      const target = parseRef(value.target)
      if (!target || !intIn(value.seq, 1, MAX_SEQ)) return null
      return { action: 'stir', target, seq: value.seq }
    }
    default:
      return null
  }
}

export function parseBench(body: unknown): Parsed<BenchInput> {
  if (!isRecord(body)) return { ok: false, error: 'Expected an object' }
  if (!intIn(body.benchVersion, 0, 2 ** 31 - 1)) return { ok: false, error: 'benchVersion must be an integer ≥ 0' }
  if (!intIn(body.seconds, 0, MAX_SECONDS)) return { ok: false, error: `seconds must be an integer from 0 to ${MAX_SECONDS}` }
  if (!Array.isArray(body.bench)) return { ok: false, error: 'bench must be a list of facts' }
  if (body.bench.length > MAX_LAB_FACTS) return { ok: false, error: `At most ${MAX_LAB_FACTS} facts` }
  if (Buffer.byteLength(JSON.stringify(body.bench)) > MAX_BENCH_BYTES) return { ok: false, error: 'The bench is too large' }
  const bench: LabFact[] = []
  for (const item of body.bench) {
    const fact = parseLabFact(item)
    if (!fact) return { ok: false, error: 'Invalid fact' }
    bench.push(fact)
  }
  return { ok: true, value: { benchVersion: body.benchVersion, bench, seconds: body.seconds } }
}
