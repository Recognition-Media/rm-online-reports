import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shouldRender } from './draftVisibility.ts'

const prod = { dev: false, previewDrafts: false, previewMapDrafts: false }

test('live reports always render', () => {
  assert.equal(shouldRender({ status: 'live', template: 'horizontal' }, prod), true)
})
test('production never renders drafts', () => {
  assert.equal(shouldRender({ status: 'draft', template: 'horizontal' }, prod), false)
  assert.equal(shouldRender({ status: 'draft', template: 'map' }, prod), false)
})
test('dev renders drafts', () => {
  assert.equal(shouldRender({ status: 'draft' }, { ...prod, dev: true }), true)
})
test('branch previews render drafts of every layout', () => {
  for (const template of ['horizontal', 'vertical', 'map', undefined]) {
    assert.equal(shouldRender({ status: 'draft', template }, { ...prod, previewDrafts: true }), true)
  }
})
test('the older map-only switch still renders only map drafts', () => {
  assert.equal(shouldRender({ status: 'draft', template: 'map' }, { ...prod, previewMapDrafts: true }), true)
  assert.equal(shouldRender({ status: 'draft', template: 'horizontal' }, { ...prod, previewMapDrafts: true }), false)
})
test('missing report never renders', () => {
  assert.equal(shouldRender(null, { ...prod, previewDrafts: true }), false)
})
