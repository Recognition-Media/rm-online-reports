import { test } from 'node:test'
import assert from 'node:assert/strict'
import { splitBold } from './inline.ts'

test('text between ** markers comes back bold', () => {
  assert.deepEqual(splitBold('So we asked, **"what sticks?"**'), [
    { text: 'So we asked, ', bold: false },
    { text: '"what sticks?"', bold: true },
  ])
})

test('plain text is one plain part', () => {
  assert.deepEqual(splitBold('No markers here.'), [{ text: 'No markers here.', bold: false }])
})

test('an unclosed marker stays as plain text', () => {
  assert.deepEqual(splitBold('Price **is'), [{ text: 'Price **is', bold: false }])
})

test('text between {{ }} comes back as an accent (brand color), separate from bold', () => {
  assert.deepEqual(splitBold('Ask {{"what sticks?"}} now'), [
    { text: 'Ask ', bold: false },
    { text: '"what sticks?"', bold: false, accent: true },
    { text: ' now', bold: false },
  ])
})
