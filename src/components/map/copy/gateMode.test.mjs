import { test } from 'node:test'
import assert from 'node:assert/strict'
import { content } from '../reports/w31/content.ts'
import { gateMode } from './gateMode.ts'

test('CMS sign-up style: "upfront" = sign up before reading; "teaser" = free preview until the first section', () => {
  assert.deepEqual(gateMode('upfront', content), { teaser: false, freeUntil: undefined })
  assert.deepEqual(gateMode('teaser', content), { teaser: true, freeUntil: 'attention' })
})

test('no CMS choice: the report\'s code default (W31: teaser at Section 1; a report without one: upfront)', () => {
  assert.deepEqual(gateMode(undefined, content), { teaser: true, freeUntil: 'attention' })
  const noDefault = { ...content, gate: { ...content.gate, freeUntil: undefined } }
  assert.deepEqual(gateMode(null, noDefault), { teaser: false, freeUntil: undefined })
  assert.deepEqual(gateMode('teaser', noDefault), { teaser: true, freeUntil: content.sections[0].id }, 'teaser picks the first section when the code names none')
})

test('"split" (50/50 test): each visitor gets their variant; a visitor not in the test gets the report\'s code default', () => {
  assert.deepEqual(gateMode('split', content, 'upfront'), { teaser: false, freeUntil: undefined })
  assert.deepEqual(gateMode('split', content, 'teaser'), { teaser: true, freeUntil: 'attention' })
  assert.deepEqual(gateMode('split', content, null), gateMode(undefined, content), 'no variant (bot, direct link, before the browser decides) = code default')
  const noDefault = { ...content, gate: { ...content.gate, freeUntil: undefined } }
  assert.deepEqual(gateMode('split', noDefault, undefined), { teaser: false, freeUntil: undefined })
  assert.deepEqual(gateMode('split', noDefault, 'teaser'), { teaser: true, freeUntil: content.sections[0].id })
  assert.deepEqual(gateMode('upfront', content, 'teaser'), { teaser: false, freeUntil: undefined }, 'a variant is ignored unless the style is "split"')
})
