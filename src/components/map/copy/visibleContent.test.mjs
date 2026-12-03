import { test } from 'node:test'
import assert from 'node:assert/strict'
import { content } from '../reports/w31/content.ts'
import { visibleContent } from './visibleContent.ts'
import { navStops } from '../sections/navStops.ts'

test('Takeaways marked local-only are hidden (section and nav stop) on live builds and shown in local dev', () => {
  const c = { ...content, takeawaysLocalOnly: true }
  const live = visibleContent(c, false)
  assert.equal(live.takeaways, undefined)
  assert.ok(!navStops(live).some((s) => s.label === 'Takeaways'))
  assert.deepEqual(visibleContent(c, true).takeaways, content.takeaways)
})

test('Takeaways marked desktop-only never show on phones', () => {
  const c = { ...content, takeawaysDesktopOnly: true }
  assert.equal(visibleContent(c, true, true).takeaways, undefined)
  assert.deepEqual(visibleContent(c, true, false).takeaways, content.takeaways)
})

test('W31 now shows Takeaways everywhere (live and phones)', () => {
  assert.equal(visibleContent(content, false, true), content)
  assert.ok(navStops(visibleContent(content, false, false)).some((s) => s.label === 'Takeaways'))
})
