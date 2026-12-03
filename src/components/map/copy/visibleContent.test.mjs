import { test } from 'node:test'
import assert from 'node:assert/strict'
import { content } from '../reports/w31/content.ts'
import { visibleContent } from './visibleContent.ts'
import { navStops } from '../sections/navStops.ts'

test('W31 Takeaways are local-only: hidden (section and nav stop) on live builds, shown in local dev', () => {
  assert.equal(content.takeawaysLocalOnly, true)
  const live = visibleContent(content, false)
  assert.equal(live.takeaways, undefined)
  assert.ok(!navStops(live).some((s) => s.label === 'Takeaways'))
  const local = visibleContent(content, true)
  assert.deepEqual(local.takeaways, content.takeaways)
  assert.ok(navStops(local).some((s) => s.label === 'Takeaways'))
})

test('reports without the flag are untouched', () => {
  const c = { ...content, takeawaysLocalOnly: undefined }
  assert.equal(visibleContent(c, false), c)
})

test('phones never show Takeaways (section or nav stop), even in local dev', () => {
  assert.equal(content.takeawaysDesktopOnly, true)
  const phoneLocal = visibleContent(content, true, true)
  assert.equal(phoneLocal.takeaways, undefined)
  assert.ok(!navStops(phoneLocal).some((s) => s.label === 'Takeaways'))
  assert.deepEqual(visibleContent(content, true, false).takeaways, content.takeaways)
})
