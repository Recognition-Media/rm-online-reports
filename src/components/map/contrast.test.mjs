import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseRgb, isDark } from './contrast.ts'

test('reads rgb() and rgba() colors; fully transparent counts as no color', () => {
  assert.deepEqual(parseRgb('rgb(20, 20, 20)'), [20, 20, 20])
  assert.deepEqual(parseRgb('rgba(240, 235, 223, 0.9)'), [240, 235, 223])
  assert.equal(parseRgb('rgba(0, 0, 0, 0)'), null)
  assert.equal(parseRgb('transparent'), null)
})

test('ink and forest read as dark; W31 beige, yellow and pink read as light', () => {
  assert.equal(isDark([20, 20, 20]), true)
  assert.equal(isDark([12, 87, 63]), true)
  assert.equal(isDark([240, 235, 223]), false)
  assert.equal(isDark([250, 187, 51]), false)
  assert.equal(isDark([251, 170, 239]), false)
})
