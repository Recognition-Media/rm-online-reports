import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseCount, countAt, stepDelay } from './countUp.ts'

test('a whole number or a percentage can count up; anything else cannot', () => {
  assert.deepEqual(parseCount('70'), { to: 70, suffix: '' })
  assert.deepEqual(parseCount('57%'), { to: 57, suffix: '%' })
  assert.equal(parseCount('2/3'), null)
  assert.equal(parseCount('400+'), null)
})

test('the count starts at 0, eases out, and lands exactly on the target', () => {
  assert.equal(countAt(70, 0), 0)
  assert.equal(countAt(70, 1), 70)
  assert.ok(countAt(70, 0.5) > 35, 'ease-out runs ahead of linear at the midpoint')
  assert.equal(countAt(70, 1.4), 70)
})

test('each meter step lights when the count reaches it, so the meter and number finish together', () => {
  assert.equal(stepDelay(13, 14), 1, 'the last step lands with the final number')
  // Step 7 of 14 is half the value; the eased count gets there well before half the time.
  assert.ok(stepDelay(6, 14) < 0.5)
  assert.ok(Math.abs(countAt(70, stepDelay(6, 14)) - 35) <= 1)
})
