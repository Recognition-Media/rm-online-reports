import type { Theme } from './themeMath'

/**
 * Helping readers into the map (Steve's feedback, 2026-12-03): the map opens with a preview of one theme,
 * and every drawer has previous / next buttons so one click leads through all 18.
 */

/** The order the drawers step through: the map's families as they read, Meaning (left) then Form (right). */
export const DRAWER_ORDER: readonly string[] = [
  'voice', 'authorship', // Presence
  'humour', 'emotion', 'nostalgia', 'delight', // Feeling
  'shared', 'recognition', // Belonging
  'insight', 'stakes', // Substance
  'craft', 'spectacle', // Execution
  'novelty', 'concept', // Invention
  'stickiness', 'participation', // Spread
  'narrative', 'format', // Structure
]

/** The theme before and after this one (wrapping around), or null for anything that isn't a theme drawer. */
export function drawerNeighbors(id: string): { prev: string; next: string } | null {
  const i = DRAWER_ORDER.indexOf(id)
  if (i < 0) return null
  const n = DRAWER_ORDER.length
  return { prev: DRAWER_ORDER[(i - 1 + n) % n], next: DRAWER_ORDER[(i + 1) % n] }
}

/** The theme previewed when the map first appears: Humor, the biggest shape. */
export const PREVIEW_THEME_ID = 'humour'

/** What the preview card shows: the drawer's pill and headline plus its first memory, in the theme's colors. */
export function previewOf(t: Theme) {
  const first = t.answers[0]
  return {
    pill: t.family ? `${t.family} · ${t.name}` : t.name,
    headline: t.line,
    quote: first?.why ?? '',
    project: first?.project ?? '',
    count: t.mentions ? `${t.mentions} memories` : '',
    cta: `Open ${t.name}`,
    color: t.color,
    ink: t.ink,
  }
}
