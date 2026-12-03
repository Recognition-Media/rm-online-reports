import { test } from 'node:test'
import assert from 'node:assert/strict'
import { themes } from './themes.ts'
import { DRAWER_ORDER, drawerNeighbors, PREVIEW_THEME_ID, previewOf } from './drawerNav.ts'

test('drawer order walks every theme exactly once, Meaning families first (as the map reads), then Form', () => {
  assert.deepEqual([...DRAWER_ORDER].sort(), themes.map((t) => t.id).sort())
  const fam = DRAWER_ORDER.map((id) => themes.find((t) => t.id === id).family)
  assert.deepEqual([...new Set(fam)], ['Presence', 'Feeling', 'Belonging', 'Substance', 'Execution', 'Invention', 'Spread', 'Structure'])
})

test('previous / next wrap around the ends, so every drawer has both buttons', () => {
  assert.deepEqual(drawerNeighbors('humour'), { prev: 'authorship', next: 'emotion' })
  assert.deepEqual(drawerNeighbors(DRAWER_ORDER[0]), { prev: DRAWER_ORDER.at(-1), next: DRAWER_ORDER[1] })
  assert.deepEqual(drawerNeighbors(DRAWER_ORDER.at(-1)), { prev: DRAWER_ORDER.at(-2), next: DRAWER_ORDER[0] })
  assert.equal(drawerNeighbors('pole:meaning'), null)
})

test('the map opens with a Humor preview: family pill, drawer headline, first memory and its count, in the theme color', () => {
  assert.equal(PREVIEW_THEME_ID, 'humour')
  const p = previewOf(themes.find((t) => t.id === PREVIEW_THEME_ID))
  assert.deepEqual(p, {
    pill: 'Feeling · Humor',
    headline: 'A laugh is the fastest way in.',
    quote: 'Hilarious, smart, showed how gullible consumers can be.',
    project: "Jimmy Kimmel's Erewhon hose-water prank",
    count: '66 memories',
    cta: 'Open Humor',
    color: 'var(--w31-orange)',
    ink: 'var(--w31-ink)',
  })
})
