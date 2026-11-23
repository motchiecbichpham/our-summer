// Checks a spec's markers against its simulation file (<slug>.sim.json). See ../spec.md "Markers".
// Node only: used by render.mjs (reports problems) and hub-seed.mjs (refuses to write on errors).
import { existsSync, readFileSync } from 'node:fs'

// Hub-wide header pitch in spec units, so every part plugs into every breadboard. Keep in sync with spec.md.
export const PITCH = 10
const PITCH_TOL = 0.5
const FLOAT_TOL = 4

export const ARCHETYPES = ['power', 'passive', 'emitter', 'input', 'analog_sensor', 'digital_sensor', 'actuator', 'mcu', 'comms', 'display', 'breadboard', 'substance', 'container']
export const PIN_TYPES = ['power_in', 'power_out', 'ground', 'digital_in', 'digital_out', 'digital_io', 'analog_in', 'analog_out', 'pwm', 'i2c_sda', 'i2c_scl', 'spi_mosi', 'spi_miso', 'spi_sck', 'spi_cs', 'uart_tx', 'uart_rx', 'other']
export const CONNECTORS = ['male_header', 'female_header', 'grove', 'jst_ph', 'jst_xh', 'screw_terminal', 'usb_c', 'micro_usb', 'wire_lead', 'solder_pad', 'pogo', 'breadboard_hole']
export const MARKER_KINDS = ['PIN', 'EMIT', 'PRESS', 'PIVOT', 'KNOB', 'SENSE', 'SCREEN', 'OPENING', 'POUR', 'LID']
const BUS_TYPES = ['i2c', 'spi', 'uart', 'onewire']
const NEEDS_PART = new Set(['EMIT', 'PRESS', 'PIVOT', 'KNOB', 'SCREEN', 'LID'])
const NAME = new RegExp(`^(?:([A-Z][A-Z0-9]*)/)?(${MARKER_KINDS.join('|')})(?:_([A-Za-z0-9_+.-]+))?$`)
const SUB_ID = /^[A-Z][A-Z0-9]*$/
const PIN_NAME = /^[A-Za-z0-9_+.-]+$/
const AXES = { '+x': [1, 0, 0], '-x': [-1, 0, 0], '+y': [0, 1, 0], '-y': [0, -1, 0], '+z': [0, 0, 1], '-z': [0, 0, -1] }

export function dirOf(d) {
  const v = typeof d === 'string' ? AXES[d] : Array.isArray(d) && d.length === 3 && d.every(Number.isFinite) ? d : null
  const l = v ? Math.hypot(...v) : 0
  return l > 1e-9 ? v.map((c) => c / l) : null
}

/** `docs/3d-objects/x.mjs` → `docs/3d-objects/x.sim.json`, or null if there is none. */
export function loadSim(specPath) {
  const p = specPath.replace(/\.(mjs|json)$/, '') + '.sim.json'
  return existsSync(p) ? { path: p, sim: JSON.parse(readFileSync(p, 'utf8')) } : { path: p, sim: null }
}

// Rough spec-space bounding boxes (y down), padded by the deepest decal so lens tips count as surface.
function partBoxes(parts) {
  return parts.map((p) => {
    if (p.box) {
      const [cx, cy, cz, w, h, d] = p.box
      const pad = Math.max(0, ...(p.decals ?? []).map((dc) => dc.depth ?? 1.5))
      const half = p.rotate?.some((a) => a) ? Array(3).fill(Math.hypot(w, h, d) / 2) : [w / 2, h / 2, d / 2]
      return { lo: [cx, cy, cz].map((c, k) => c - half[k] - pad), hi: [cx, cy, cz].map((c, k) => c + half[k] + pad) }
    }
    const { at, dia, len, axis = 'z' } = p.cyl
    const ai = { x: 0, y: 1, z: 2 }[axis]
    const half = p.rotate?.some((a) => a) ? Array(3).fill(Math.hypot(len / 2, dia / 2)) : [0, 1, 2].map((k) => (k === ai ? len / 2 : dia / 2))
    return { lo: at.map((c, k) => c - half[k]), hi: at.map((c, k) => c + half[k]) }
  })
}
const distToBox = (p, { lo, hi }) => Math.hypot(...p.map((c, k) => Math.max(lo[k] - c, 0, c - hi[k])))

/**
 * Returns { errors, warnings, unverified, summary }.
 * requireSim: true on the iot shelf, where a sim file is mandatory.
 */
export function checkSim(spec, sim, { requireSim = false } = {}) {
  const errors = [], warnings = [], unverified = []
  const markers = spec.markers ?? []
  if (!Array.isArray(markers)) return { errors: ['spec.markers must be an array'], warnings, unverified, summary: null }

  // ---- markers on their own ----
  const ids = new Set(spec.parts.map((p) => p.id).filter(Boolean))
  const boxes = partBoxes(spec.parts)
  const seen = new Set()
  for (const [i, m] of markers.entries()) {
    const at = `markers[${i}]${m?.name ? ` (${m.name})` : ''}`
    const hit = typeof m?.name === 'string' && m.name.match(NAME)
    if (!hit) { errors.push(`${at}: name must be KIND or KIND_id, optionally prefixed SUB/ (kinds: ${MARKER_KINDS.join(', ')})`); continue }
    const kind = hit[2]
    if (kind === 'PIN' && !hit[3]) errors.push(`${at}: a PIN marker needs a pin name, e.g. PIN_VCC`)
    if (seen.has(m.name)) errors.push(`${at}: duplicate marker name`)
    seen.add(m.name)
    if (!Array.isArray(m.at) || m.at.length !== 3 || !m.at.every(Number.isFinite)) { errors.push(`${at}: at must be [x, y, z]`); continue }
    if (!dirOf(m.dir)) errors.push(`${at}: dir must be one of ${Object.keys(AXES).join(' ')} or a non-zero [x, y, z]`)
    if (NEEDS_PART.has(kind) && !m.part) errors.push(`${at}: ${kind} needs part (the id of the part the simulator animates)`)
    if (m.part && !ids.has(m.part)) errors.push(`${at}: part "${m.part}" is not a part id in the spec`)
    if (kind === 'PRESS' && !(m.travel > 0)) errors.push(`${at}: PRESS needs travel > 0`)
    if ((kind === 'PIVOT' || kind === 'KNOB') && !(Array.isArray(m.range) && m.range.length === 2 && m.range[0] < m.range[1])) errors.push(`${at}: ${kind} needs range [min, max] in degrees`)
    if (kind === 'SCREEN' && !(Array.isArray(m.size) && m.size.length === 2 && m.size.every((v) => v > 0))) errors.push(`${at}: SCREEN needs size [w, h]`)
    if (m.row !== undefined && kind !== 'PIN') warnings.push(`${at}: row only applies to PIN markers`)
    const gap = Math.min(...boxes.map((b) => distToBox(m.at, b)))
    if (gap > FLOAT_TOL) warnings.push(`${at}: floats ${gap.toFixed(1)} units away from the nearest part`)
  }

  // ---- rows: even spacing at PITCH ----
  const rows = new Map()
  for (const m of markers) if (m?.row !== undefined && NAME.test(m.name ?? '') && Array.isArray(m.at)) {
    if (!rows.has(m.row)) rows.set(m.row, [])
    rows.get(m.row).push(m)
  }
  const rowOrder = new Map()
  for (const [row, ms] of rows) {
    if (ms.length < 2) continue
    const spread = [0, 1, 2].map((k) => Math.max(...ms.map((m) => m.at[k])) - Math.min(...ms.map((m) => m.at[k])))
    const k = spread.indexOf(Math.max(...spread))
    const sorted = [...ms].sort((a, b) => a.at[k] - b.at[k])
    for (let i = 1; i < sorted.length; i++) {
      const d = Math.hypot(...sorted[i].at.map((c, j) => c - sorted[i - 1].at[j]))
      if (Math.abs(d - PITCH) > PITCH_TOL) warnings.push(`row ${row}: ${sorted[i - 1].name} → ${sorted[i].name} is ${d.toFixed(1)} apart, the Hub pitch is ${PITCH}`)
    }
    rowOrder.set(row, sorted.map((m) => m.name))
  }

  // ---- sim file ----
  if (!sim) {
    if (requireSim) errors.push('missing <slug>.sim.json next to the spec (required on the iot shelf)')
    else if (markers.some((m) => /(^|\/)PIN_/.test(m?.name ?? ''))) warnings.push('PIN markers but no sim file: pins have no electrical definition')
    return { errors, warnings, unverified, summary: { markers: markers.length, pins: 0, archetype: null } }
  }

  if (spec.slug && sim.slug && spec.slug !== sim.slug) errors.push(`sim.slug "${sim.slug}" differs from spec slug "${spec.slug}"`)
  if (typeof sim.source !== 'string' || !sim.source.trim()) warnings.push('sim.source is empty: cite the datasheet or vendor page')

  const expectedPins = [] // full marker names, in printed order
  const expectedOther = []
  const scope = (s, prefix, where) => {
    if (!ARCHETYPES.includes(s.archetype)) errors.push(`${where}.archetype must be one of ${ARCHETYPES.join(', ')}`)
    if (s.unverified) unverified.push(`${where}`)
    const names = new Set()
    for (const [i, p] of (s.pins ?? []).entries()) {
      const w = `${where}.pins[${i}]${p?.name ? ` (${p.name})` : ''}`
      if (typeof p?.name !== 'string' || !PIN_NAME.test(p.name)) { errors.push(`${w}: name must match ${PIN_NAME}`); continue }
      if (names.has(p.name)) errors.push(`${w}: duplicate pin name; use ${p.name}_2 and set label`)
      names.add(p.name)
      if (!PIN_TYPES.includes(p.type)) errors.push(`${w}: type must be one of ${PIN_TYPES.join(', ')}`)
      if (p.connector !== undefined && !CONNECTORS.includes(p.connector)) errors.push(`${w}: connector must be one of ${CONNECTORS.join(', ')}`)
      if (p.voltage !== undefined && !(Array.isArray(p.voltage) && p.voltage.length === 2 && p.voltage[0] <= p.voltage[1])) errors.push(`${w}: voltage must be [min, max]`)
      if (p.unverified) unverified.push(w)
      expectedPins.push(`${prefix}PIN_${p.name}`)
    }
    for (const [i, b] of (s.buses ?? []).entries()) {
      const w = `${where}.buses[${i}]`
      if (!BUS_TYPES.includes(b?.type)) errors.push(`${w}: type must be one of ${BUS_TYPES.join(', ')}`)
      for (const pn of b?.pins ?? []) if (!names.has(pn)) errors.push(`${w}: pin "${pn}" is not in ${where}.pins`)
      if (b?.unverified) unverified.push(w)
    }
    for (const [i, b] of (s.behaviour ?? []).entries()) {
      const w = `${where}.behaviour[${i}]`
      const full = `${prefix}${b?.marker ?? ''}`
      const hit = full.match(NAME)
      if (!hit || hit[2] === 'PIN') errors.push(`${w}: marker must be a non-PIN marker name (e.g. EMIT_PWR, SENSE_LIGHT)`)
      else expectedOther.push(full)
      if (b?.unverified) unverified.push(w)
    }
  }
  scope(sim, '', 'sim')
  const subIds = new Set()
  for (const [i, sp] of (sim.subparts ?? []).entries()) {
    const w = `sim.subparts[${i}]`
    if (typeof sp?.id !== 'string' || !SUB_ID.test(sp.id)) { errors.push(`${w}.id must match ${SUB_ID} (e.g. LED1)`); continue }
    if (subIds.has(sp.id)) errors.push(`${w}.id "${sp.id}" is used twice`)
    subIds.add(sp.id)
    scope(sp, `${sp.id}/`, `${w} (${sp.id})`)
  }

  // ---- markers ↔ sim ----
  const expected = new Set([...expectedPins, ...expectedOther])
  for (const name of expected) if (!seen.has(name)) errors.push(`sim defines ${name} but the spec has no marker for it`)
  for (const name of seen) if (!expected.has(name)) errors.push(`marker ${name} has no entry in the sim file (pins or behaviour)`)

  // Row order must follow the printed pin order (either reading direction).
  for (const [row, got] of rowOrder) {
    const want = expectedPins.filter((n) => got.includes(n))
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i])
    if (want.length === got.length && !same(got, want) && !same([...got].reverse(), want)) {
      errors.push(`row ${row}: markers run ${got.join(', ')} but the sim file lists ${want.join(', ')}`)
    }
  }

  return { errors, warnings, unverified, summary: { markers: markers.length, pins: expectedPins.length, archetype: sim.archetype } }
}
