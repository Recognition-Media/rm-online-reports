import { test } from 'node:test'
import assert from 'node:assert/strict'
import { themes } from './themes.ts'
import { poleCopy } from './content.ts'
import { applyThemeCopy, buildThemeCopy, applyPoleCopy, buildPoleCopy } from './themeCopy.ts'
import { richKit, toBlocks } from '../../copy/rich.ts'
const clone = (x) => JSON.parse(JSON.stringify(x))
const normTheme = (t) => (t.copy === undefined ? t : { ...t, copy: toBlocks(t.copy, 'underline') })
const normPole = (p) => ({ ...p, copy: toBlocks(p.copy, 'underline'), quote: { ...p.quote, text: toBlocks(p.quote.text, 'underline') } })

test('theme drawers round-trip: built copy laid over code renders the same', () => {
  const built = clone(buildThemeCopy(themes, richKit))
  assert.deepEqual(built.map((t) => t._key), themes.map((t) => t.id))
  for (const t of themes) assert.deepEqual(normTheme(applyThemeCopy(t, built.find((b) => b._key === t.id), richKit)), normTheme(t))
  const poles = clone(buildPoleCopy(poleCopy, richKit))
  for (const p of ['meaning', 'form']) assert.deepEqual(normPole(applyPoleCopy(poleCopy[p], poles.find((b) => b._key === p), richKit)), normPole(poleCopy[p]))
})

test('theme CMS text wins (line, a memory, case study caption); a cleared Why It Works falls back; counts, colors and videos stay', () => {
  const humor = themes.find((t) => t.id === 'humour')
  const cms = clone(buildThemeCopy(themes, richKit)).find((b) => b._key === 'humour')
  cms.line = 'New line.'
  cms.answers[0].why = 'New why.'
  cms.caseStudy.line = 'New caption.'
  cms.copy = []
  const out = applyThemeCopy(humor, cms, richKit)
  assert.equal(out.line, 'New line.')
  assert.equal(out.answers[0].why, 'New why.')
  assert.equal(out.caseStudy.line, 'New caption.')
  assert.equal(out.copy, humor.copy)
  assert.equal(out.count, humor.count)
  assert.equal(out.caseStudy.src, humor.caseStudy.src)
})

test('pole CMS text wins; empty falls back', () => {
  const out = applyPoleCopy(poleCopy.form, { _key: 'form', headline: 'New', quoteText: [] }, richKit)
  assert.equal(out.headline, 'New')
  assert.equal(out.quote.text, poleCopy.form.quote.text)
})
