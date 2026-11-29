import { test } from 'node:test'
import assert from 'node:assert/strict'
import { themes } from './themes.ts'
import { validateThemes, computeThemeStats, topThemeIds, missingCities } from './themeMath.ts'
import { CITIES } from './cities.ts'

test('seed data is valid', () => {
  assert.deepEqual(validateThemes(themes), [])
})

test('seed data matches the JSON, everyone (376 coded answers, 64/36)', () => {
  const s = computeThemeStats(themes)
  assert.equal(themes.length, 18)
  assert.equal(s.total, 376)
  assert.equal(s.poles.meaning.label, '64%')
  assert.equal(s.poles.form.label, '36%')
  // Humour is 47/376 = 12.5% exactly: shows as 13%
  assert.equal(s.themes.find((t) => t.id === 'humour').label, '13%')
})

test('every theme uses a Webby 31 brand color from brand.css', () => {
  for (const t of themes) {
    assert.match(t.color, /^var\(--w31-(beige|blue|blue-light|yellow|orange|forest|watermelon|green|pink)\)$/, `${t.id} color ${t.color}`)
    assert.match(t.ink, /^var\(--w31-(ink|beige)\)$/, `${t.id} ink ${t.ink}`)
  }
})

test('with the real data, blobs on the same side barely overlap after spreading', async () => {
  const { spreadPositions, BLOB_RADIUS } = await import('./themeMath.ts')
  const s = spreadPositions(computeThemeStats(themes), 1.15)
  for (const a of s.themes) for (const b of s.themes) {
    if (a.id >= b.id || a.pole !== b.pole || !a.size || !b.size) continue
    const d = Math.hypot(a.x - b.x, a.y - b.y)
    const min = (a.size + b.size) * BLOB_RADIUS
    assert.ok(d >= min * 0.97, `${a.id} and ${b.id} overlap: ${Math.round(d)} < ${Math.round(min)}`)
  }
})

// Theme families from w31-report-data-themes.json. Color = family, so readers can trust "same color, same family".
const FAMILY = {
  humour: 'Feeling', emotion: 'Feeling', delight: 'Feeling', nostalgia: 'Feeling',
  voice: 'Presence', authorship: 'Presence', insight: 'Substance', stakes: 'Substance',
  shared: 'Belonging', recognition: 'Belonging', novelty: 'Invention', concept: 'Invention',
  narrative: 'Structure', format: 'Structure', craft: 'Execution', spectacle: 'Execution',
  stickiness: 'Spread', participation: 'Spread',
}

test('each theme family has its own color, and no two families share one', () => {
  const byFamily = {}
  for (const t of themes) (byFamily[FAMILY[t.id]] ??= new Set()).add(t.color)
  assert.equal(Object.keys(byFamily).length, 8)
  for (const [fam, colors] of Object.entries(byFamily)) assert.equal(colors.size, 1, `${fam} uses ${[...colors]}`)
  const all = Object.values(byFamily).map((c) => [...c][0])
  assert.equal(new Set(all).size, 8, `families sharing a color: ${all}`)
})

test('"Two out of three" stays true: Meaning leads 60–70% of coded answers', () => {
  const share = computeThemeStats(themes).poles.meaning.share
  assert.ok(share >= 0.6 && share < 0.7, `Meaning is ${(share * 100).toFixed(1)}%. Update the Beat 1 headline in content.ts before shipping.`)
})

test('every theme drawer has 2–3 real answers', () => {
  for (const t of themes) assert.ok(t.answers.length >= 2 && t.answers.length <= 3, `${t.id} has ${t.answers.length}`)
})

test('case studies only in the top 10 themes (ties included)', () => {
  const top = topThemeIds(themes, 10)
  for (const t of themes) if (t.caseStudy) assert.ok(top.has(t.id), `${t.id} is outside the top 10`)
})

test('every confirmed city is represented in at least one drawer', () => {
  assert.deepEqual(missingCities(themes, CITIES), [])
})
