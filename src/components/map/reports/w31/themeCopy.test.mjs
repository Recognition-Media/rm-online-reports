import { test } from 'node:test'
import assert from 'node:assert/strict'
import { themes } from './themes.ts'
import { poleCopy } from './content.ts'
import { applyThemeCopy, buildThemeCopy, applyPoleCopy, buildPoleCopy } from './themeCopy.ts'
const clone = (x) => JSON.parse(JSON.stringify(x))

test('theme drawers round-trip: built copy laid over code changes nothing', () => {
  const built = clone(buildThemeCopy(themes))
  assert.deepEqual(built.map((t) => t._key), themes.map((t) => t.id))
  for (const t of themes) assert.deepEqual(applyThemeCopy(t, built.find((b) => b._key === t.id)), t)
  for (const p of ['meaning', 'form']) assert.deepEqual(applyPoleCopy(poleCopy[p], clone(buildPoleCopy(poleCopy)).find((b) => b._key === p)), poleCopy[p])
})

test('theme CMS text wins (line, Why It Works, a memory, case study caption); counts, colors and videos stay', () => {
  const humor = themes.find((t) => t.id === 'humour')
  const cms = clone(buildThemeCopy(themes)).find((b) => b._key === 'humour')
  cms.line = 'New line.'
  cms.answers[0].why = 'New why.'
  cms.caseStudy.line = 'New caption.'
  cms.copy = '  '
  const out = applyThemeCopy(humor, cms)
  assert.equal(out.line, 'New line.')
  assert.equal(out.answers[0].why, 'New why.')
  assert.equal(out.caseStudy.line, 'New caption.')
  assert.equal(out.copy, humor.copy)
  assert.equal(out.count, humor.count)
  assert.equal(out.caseStudy.src, humor.caseStudy.src)
})

test('pole CMS text wins; empty falls back', () => {
  const out = applyPoleCopy(poleCopy.form, { _key: 'form', headline: 'New', quoteText: '' })
  assert.equal(out.headline, 'New')
  assert.equal(out.quote.text, poleCopy.form.quote.text)
})
