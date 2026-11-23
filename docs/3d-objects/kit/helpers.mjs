// Active copy of the archived ../_helpers.mjs (unchanged code, imports point at ./kit). Used by the backfilled specs.
// Shared helpers for the mini-volcano material specs (same calls as ModelBuilder in parts.ts).
export function builder() {
  const parts = []
  const box = (id, cx, cy, cz, w, h, d, color, extra = {}) => {
    const p = { id, box: [cx, cy, cz, w, h, d], color, decals: [], ...extra }
    parts.push(p)
    return p
  }
  const cyl = (id, x, y, z, dia, len, color, axis = 'y', extra = {}) => {
    const p = { id, cyl: { at: [x, y, z], dia, len, axis, seg: 36 }, color, ...extra }
    parts.push(p)
    return p
  }
  const rect = (p, face, x, y, w, h, color, depth = 1.5, line = true) => p.decals.push({ face, rect: [x, y, w, h], color, depth, line })
  const disc = (p, face, x, y, dia, color, depth = 1.5, line = true) => p.decals.push({ face, disc: [x, y, dia], color, depth, line })
  const label = (p, face, x, y, w, h, text, size, color = 'ink', weight = 700) => p.decals.push({ face, label: [x, y, w, h], text, size, color, weight })
  const screws = (p, face, W, H, inset = 6, d = 6) => {
    for (const [x, y] of [[inset, inset], [W - inset - d, inset], [inset, H - inset - d], [W - inset - d, H - inset - d]]) disc(p, face, x, y, d, 'line-strong', 1)
  }
  return { parts, box, cyl, rect, disc, label, screws }
}
