// The end of a design round: the agent's closing JSON block, and the draft result built from hub-seed.mjs --json.
// The backend never trusts a model the agent writes in chat; the row always comes from hub-seed.mjs.
import { SLUG } from '../routes/shared/params.js'
import { type HubShelf } from '../types/deviceHub.js'
import { type HubDraftAssumption, type HubDraftResult, type HubDraftSim } from '../types/hubDraft.js'

export type RoundBlock =
  | { ok: true; slug: string; assumptions: HubDraftAssumption[] }
  | { ok: false; reason: string }

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** The last fenced JSON block of the agent's reply, or an error message when there is none or it's malformed. */
export function parseRoundBlock(text: string): RoundBlock | { error: string } {
  const blocks = [...text.matchAll(/```(?:json)?\s*\n([\s\S]*?)\n\s*```/g)].map((m) => m[1] ?? '')
  const last = blocks.at(-1)
  if (last === undefined) return { error: 'The agent ended the round without its result block' }
  let value: unknown
  try {
    value = JSON.parse(last)
  } catch {
    return { error: 'The agent’s result block is not valid JSON' }
  }
  if (!isObject(value) || typeof value.ok !== 'boolean') return { error: 'The agent’s result block has no "ok"' }
  if (!value.ok) {
    const reason = typeof value.reason === 'string' && value.reason.trim() ? value.reason.trim() : 'The agent declined the request'
    return { ok: false, reason: reason.slice(0, 500) }
  }
  if (typeof value.slug !== 'string' || !SLUG.test(value.slug) || value.slug.length > 80) {
    return { error: 'The agent’s result block has no valid slug' }
  }
  const assumptions: HubDraftAssumption[] = []
  for (const item of Array.isArray(value.assumptions) ? value.assumptions : []) {
    if (typeof item === 'string' && item.trim()) assumptions.push({ text: item.trim(), unverified: false })
    else if (isObject(item) && typeof item.text === 'string' && item.text.trim()) {
      assumptions.push({ text: item.text.trim(), unverified: item.unverified === true })
    }
  }
  return { ok: true, slug: value.slug, assumptions }
}

/** What `hub-seed.mjs --json` prints. */
export type SeedRow = Omit<HubDraftResult, 'assumptions' | 'sim'> & { warnings: string[]; unverified: string[] }

/** Checks the shape of hub-seed.mjs's output; throws on anything unexpected. */
export function parseSeedRow(stdout: string): SeedRow {
  const row: unknown = JSON.parse(stdout)
  const ok =
    isObject(row) &&
    ['slug', 'shelf', 'category', 'name', 'role', 'modelledOn'].every((k) => typeof row[k] === 'string') &&
    isObject(row.model) &&
    Array.isArray(row.model.parts) &&
    isObject(row.translations) &&
    Array.isArray(row.warnings) &&
    Array.isArray(row.unverified)
  if (!ok) throw new Error('hub-seed.mjs --json printed an unexpected row')
  return row as SeedRow
}

const strings = (value: unknown, key: string): string[] =>
  Array.isArray(value)
    ? value.flatMap((item) => (isObject(item) && typeof item[key] === 'string' ? [item[key] as string] : []))
    : []

/** The sim summary the draft page shows: archetype, pin names, behaviour markers and source. */
export function simSummary(sim: unknown): HubDraftSim | null {
  if (!isObject(sim) || typeof sim.archetype !== 'string') return null
  return {
    archetype: sim.archetype,
    pins: strings(sim.pins, 'name'),
    behaviour: strings(sim.behaviour, 'marker'),
    source: typeof sim.source === 'string' ? sim.source : null,
  }
}

/** The draft result, or a message when the row doesn't match the draft. */
export function toDraftResult(
  row: SeedRow,
  block: { slug: string; assumptions: HubDraftAssumption[] },
  shelf: HubShelf,
): HubDraftResult | { error: string } {
  if (row.slug !== block.slug) return { error: `The design files say slug ${row.slug}, the agent said ${block.slug}` }
  if (row.shelf !== shelf) return { error: `The design is on the ${row.shelf} shelf, the draft asked for ${shelf}` }
  const known = new Set(block.assumptions.map((a) => a.text))
  const assumptions = [
    ...block.assumptions,
    ...row.unverified.filter((u) => !known.has(u)).map((text) => ({ text, unverified: true })),
  ]
  const { warnings: _warnings, unverified: _unverified, ...fields } = row
  return { ...fields, assumptions, sim: simSummary(row.model.sim) }
}
