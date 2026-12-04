import { test } from 'node:test'
import assert from 'node:assert/strict'
import { segmentMiddlewareSource } from './segmentMiddleware.ts'

/** Runs the inlined snippet against a fake analytics + window and returns what Segment would send. */
function send(defaults, win, obj) {
  let middleware
  const analytics = { addSourceMiddleware: (fn) => (middleware = fn) }
  new Function('analytics', 'window', segmentMiddlewareSource(defaults))(analytics, win)
  let out
  middleware({ payload: { obj }, next: (p) => (out = p.obj) })
  return out
}

const defaults = { report_slug: 'by-popular-demand', property: 'webby' }

test('every page and track event gets report_slug, property and (in the split test) gate_variant', () => {
  const win = { __rmGateVariant: 'teaser' }
  assert.deepEqual(send(defaults, win, { type: 'page', properties: { path: '/x' } }).properties, {
    path: '/x',
    report_slug: 'by-popular-demand',
    property: 'webby',
    gate_variant: 'teaser',
  })
  assert.deepEqual(send(defaults, win, { type: 'track', event: 'lead_created', properties: { source: 'gated_content' } }).properties, {
    source: 'gated_content',
    report_slug: 'by-popular-demand',
    property: 'webby',
    gate_variant: 'teaser',
  })
  assert.deepEqual(send(defaults, win, { type: 'track', event: 'Signup Form Shown' }).properties.gate_variant, 'teaser')
})

test('no variant (not in a test, or another report): no gate_variant key at all', () => {
  const p = send(defaults, {}, { type: 'track', event: 'cta_clicked', properties: {} }).properties
  assert.deepEqual(p, { report_slug: 'by-popular-demand', property: 'webby' })
  assert.equal('gate_variant' in p, false)
})

test('values the event already set win; identify calls are left alone', () => {
  const win = { __rmGateVariant: 'upfront' }
  assert.deepEqual(send(defaults, win, { type: 'track', properties: { report_slug: 'other', gate_variant: 'teaser' } }).properties, {
    report_slug: 'other',
    property: 'webby',
    gate_variant: 'teaser',
  })
  const identify = { type: 'identify', traits: { email: 'a@b.c' } }
  assert.deepEqual(send(defaults, win, identify), { type: 'identify', traits: { email: 'a@b.c' } })
})
