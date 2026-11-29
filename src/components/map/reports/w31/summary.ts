import { assertValidThemes, computeThemeStats, familyStats, layoutFamilies, spreadPositions } from './themeMath'
import { themes } from './themes'

// Throws on duplicate ids, bad counts or unknown poles, so a typo in
// themes.ts can't ship: the dev server and the build both fail loudly.
assertValidThemes(themes)

/** How much extra room between blobs, from the center of each side (1 = mockup positions). */
const SPREAD = 1.15

/** Calculated once from the counts in themes.ts. */
export const summary = spreadPositions(computeThemeStats(themes), SPREAD)

/** The field's 8 family clouds: size = share of answers led by the family; themes inside sized by how often they're named. */
/** Biggest cloud radius on the 1440×900 canvas (was 150; enlarged 2026-11-29 so the shapes read well). */
export const FAMILY_MAX_R = 190

export const families = layoutFamilies(familyStats(themes, summary.total), FAMILY_MAX_R)
