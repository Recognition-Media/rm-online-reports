import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activeIndex, groupIndex } from './rail.ts'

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

test('a trend highlights the Part heading above it; other items own themselves', () => {
  const kinds = ['method', 'part', 'trend', 'trend', 'part', 'takeaways']
  assert.equal(groupIndex(kinds, 3), 1)
  assert.equal(groupIndex(kinds, 1), 1)
  assert.equal(groupIndex(kinds, 0), 0)
  assert.equal(groupIndex(kinds, 5), 5)
  assert.equal(groupIndex(kinds, -1), -1)
})

test('a trend with no Part above it owns itself', () => {
  assert.equal(groupIndex(['trend', 'part'], 0), 0)
})
