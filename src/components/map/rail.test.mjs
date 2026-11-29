import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activeIndex } from './rail.ts'

test('nothing is active before the first section reaches the probe line', () => {
  assert.equal(activeIndex([500, 1500], 300, false), -1)
})

test('the last section whose top has passed the probe line is active', () => {
  assert.equal(activeIndex([-900, -100, 250, 1200], 300, false), 2)
})

test('at the bottom of the page the last section is active, even if it is short', () => {
  assert.equal(activeIndex([-2000, -900, 600], 300, true), 2)
})

test('no sections, nothing active', () => {
  assert.equal(activeIndex([], 300, true), -1)
})
