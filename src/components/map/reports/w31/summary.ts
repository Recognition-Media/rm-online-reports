import { assertValidThemes, computeThemeStats, familyStats, layoutFamilies, spreadPositions } from './themeMath'
import { themes } from './themes'
import { content } from './content'
import { fitZoom, pillRect } from '../../ringGeometry'
import { isRingStop } from '../../types'

// Throws on duplicate ids, bad counts or unknown poles, so a typo in
// themes.ts can't ship: the dev server and the build both fail loudly.
assertValidThemes(themes)

/** How much extra room between blobs, from the center of each side (1 = mockup positions). */
const SPREAD = 1.15

/** Calculated once from the counts in themes.ts. */
export const summary = spreadPositions(computeThemeStats(themes), SPREAD)

/** The field zooms around this point (same as before). */
export const FIELD_ORIGIN = { x: 720, y: 470 }
/** Jordana: field at 100% with the ring (was 1.2 before the ring). Smaller only if a pill would cover a blob. */
export const MAX_FIELD_ZOOM = 1.0

/** The field's 8 family clouds: size = share of answers led by the family; themes inside sized by how often they're named. */
/** Biggest cloud radius on the canvas (was 150; enlarged 2026-12-01 — 190 is the largest that keeps every cloud clear of the stop pills). */
export const FAMILY_MAX_R = 225

export const families = layoutFamilies(familyStats(themes, summary.total), FAMILY_MAX_R)

/** Biggest zoom at which no family cloud sits under a stop pill. Recomputed if data or stop positions change. */
export const fieldZoom = fitZoom(
  // Cloud edges are a soft glow, so pills may sit over the outer fifth of a cloud.
  families.map((f) => ({ x: f.x, y: f.y, r: f.r * 0.8 })),
  content.stops.filter(isRingStop).map(pillRect),
  FIELD_ORIGIN,
  MAX_FIELD_ZOOM,
)
