// Cellular movement (Steve, 2026-12-03): each shape's outline slowly wobbles between its own polygon and two
// nearby variants with the same points, so CSS can morph between them. Deterministic per theme (same every render).

const seeded = (seed: string) => {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}
const clamp = (n: number) => Math.min(100, Math.max(0, n))
const r1 = (n: number) => Math.round(n * 10) / 10

/** Two wobbled versions of a `polygon(x% y%, …)` outline: each point pushed in or out from the center by up to ~7%. */
export function cellFrames(shape: string, seed: string): [string, string] {
  const points = shape.replace(/^polygon\(|\)$/g, '').split(',').map((p) => p.trim().split(/\s+/).map(parseFloat))
  const rand = seeded(seed)
  const frame = () =>
    `polygon(${points
      .map(([x, y]) => {
        const dx = x - 50, dy = y - 50, len = Math.hypot(dx, dy) || 1
        const push = (rand() * 2 - 1) * 7
        const drift = (rand() * 2 - 1) * 2.5
        return `${r1(clamp(x + (dx / len) * push - (dy / len) * drift))}% ${r1(clamp(y + (dy / len) * push + (dx / len) * drift))}%`
      })
      .join(', ')})`
  return [frame(), frame()]
}
